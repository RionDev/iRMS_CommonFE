# 인증 정책

토큰 관리, 인증 훅, LoginPage 사용법.

## 공통 코드 구조(중요)

현재 `@common`은 루트 `common/src`를 가리키지 않고, **각 앱 내부의 `apps/<app>/common/src`** 를 가리킨다.

- admin 앱: `@common -> apps/admin/common/src`
- portal 앱: `@common -> apps/portal/common/src`

따라서 인증 로직(`utils/token.ts`, `services/apiClient.ts`, `stores/authStore.ts` 등)을 수정할 때는 다음 원칙을 따른다.

- 한 앱만 수정하면 다른 앱에는 반영되지 않는다.
- 공통 정책 변경은 `admin/portal`의 동일 파일에 **동일하게 반영**해야 한다.
- 루트 `common/src` 변경만으로는 각 앱 동작이 자동으로 바뀌지 않는다(현재 alias 구조 기준).

## 토큰 저장 방식

| 항목          | 키                   | 저장소       |
| ------------- | -------------------- | ------------ |
| Access Token  | `irms_access_token`  | localStorage |
| Refresh Token | `irms_refresh_token` | localStorage |

토큰 관련 유틸 함수는 `utils/token.ts`에 있다. 앱에서 직접 localStorage를 조작하지 말고 아래 함수를 사용한다.

```ts
import {
  getAccessToken,
  getRefreshToken,
  saveTokens,
  clearTokens,
  decodeToken,
} from "@common/utils/token";
```

## 앱 진입점 초기화

앱이 로드될 때 `authStore.initialize()`를 반드시 호출해야 한다. 페이지 새로고침 후 로그인 상태를 복원한다.

```tsx
// main.tsx 또는 App.tsx
import { useAuthStore } from "@common/stores/authStore";

const { initialize } = useAuthStore.getState();
initialize();
```

`initialize()`는 localStorage의 access token을 읽어 만료 여부를 확인한 뒤 store 상태를 설정한다. 만료된 경우 토큰을 삭제한다.

## LoginPage

로그인은 앱마다 구현하지 않고 공통 `LoginPage`를 사용한다.

```tsx
// App.tsx 라우터 설정
import { LoginPage } from "@common/pages/LoginPage";
import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}
```

- 로그인 성공 시 `redirect` 쿼리 또는 이전 경로(`location.state.from`)로 이동
- 이전 경로가 없으면 앱 기본 경로로 이동

## 앱 진입 규칙

각 앱은 자체 `/login` 라우트를 가지며, 미인증 시 자기 앱 범위 내에서 로그인 페이지로 이동한다.

- portal: 미인증 → `/login?redirect=...`
- admin: 미인증 → `/admin/login?redirect=...`

앱 간 로그인 리다이렉트는 없다. 각 앱이 공통 `LoginPage`를 독립적으로 사용한다.
이미 로그인된 상태에서 `LoginPage`에 들어오면 `redirect` 목적지로 즉시 이동한다.

## useAuth — 인증 보호 훅

인증이 필요한 페이지에서 사용한다. 미인증 상태면 자동으로 `/login`으로 redirect한다.

```tsx
import { useAuth } from "@common/hooks/useAuth";

function MyPage() {
  const { user, isAuthenticated, logout } = useAuth();

  return <div>{user?.name} 님 환영합니다.</div>;
}
```

### 반환값

| 값                | 타입                  | 설명                                |
| ----------------- | --------------------- | ----------------------------------- |
| `user`            | `AuthPayload \| null` | 현재 로그인 사용자 정보             |
| `isAuthenticated` | `boolean`             | 인증 여부                           |
| `logout`          | `() => void`          | 로그아웃 (토큰 삭제 + store 초기화) |

`react-router-dom`의 `useNavigate`, `useLocation`을 사용하므로 `BrowserRouter` 내부에서만 호출 가능하다.

## useAppAccess — 앱(경로) 기반 접근 제어

특정 앱/페이지 경로에 대한 접근 권한을 검사한다. `apps` 테이블의 `min_role`, `team` 과 `GET /api/app/me` 결과를 기준으로 한다.

```tsx
import { useAppAccess } from "@common/hooks/useAuth";

function AdminPage() {
  const user = useAppAccess("/admin");
  // appsStore에 "/admin"이 없으면 alert 후 /portal 리다이렉트
  return <div>관리자 페이지</div>;
}
```

페이지 단위로 권한을 세분화하려면 `apps` 테이블에 해당 경로를 레코드로 등록하고, 페이지에서 `useAppAccess("/admin/apps")` 처럼 경로별로 호출한다.

## useFeatures — 앱 안의 기능 단위 노출 제어

앱 권한 아래에 기능(관련 API 묶음) 단위 권한이 있다. 기능 키는 BE 서비스 코드가 정하고(예: sample `search`/`export_csv`/`download`), 관리자가 admin 앱 → 앱 상세 → 기능 권한에서 기능별 최소 등급·허용 팀을 바꾼다.

`useFeatures(appPath)` 는 `GET /api/app/me/features?path=` 결과(내가 쓸 수 있는 기능 키)를 path 별로 한 번 불러와 캐시한다 (`featuresStore`, 로그아웃 시 초기화). 쓸 수 없는 기능의 버튼·메뉴는 숨긴다.

```tsx
import { useFeatures } from "@common/hooks/useFeatures";

function Toolbar() {
  const { can, loaded } = useFeatures("/sample");
  return <>{can("download") && <Button>다운로드</Button>}</>;
}
```

- 불러오기 전(`loaded=false`)·실패 시 `can()` 은 `false` — 기본 차단.
- FE 는 숨기기만 한다. 실제 차단은 BE `feature_dependency` 가 한다 (로그인 JWT 전용, 403).
- 판정은 BE 가 users 의 현재 role/team 으로 한다. 권한이 바뀌면 새로고침해야 화면에 반영된다.

### Role 상수

BE 와 합의된 규약: 전 구간 **대문자 영어 string** (`"SYSTEM" | "ADMIN" | "LEAD" | "MEMBER" | "GUEST"`) 으로 주고받는다. FE 는 숫자↔문자열 변환을 하지 않는다. 위계는 SYSTEM(0) > ADMIN(1) > LEAD(2) > MEMBER(3) > GUEST(4) — 번호가 작을수록 높다.

```ts
import { Role, ROLE_LABEL, type RoleType } from "@common/types/constants";

Role.SYSTEM; // "SYSTEM" — 시스템 관리자 (DB 에서만 부여, 웹 선택지에 없음)
Role.ADMIN; // "ADMIN"
Role.LEAD; // "LEAD"
Role.MEMBER; // "MEMBER"
Role.GUEST; // "GUEST"

// 사용자에게 보여줄 한국어 라벨
ROLE_LABEL["ADMIN"]; // "관리자"
ROLE_LABEL["SYSTEM"]; // "시스템 관리자"

// 타입
const role: RoleType = Role.ADMIN;
```

폼 `<option>` 생성은 `ROLE_OPTIONS` / `SIGNUP_ROLE_OPTIONS` 를 사용한다. 두 목록에 SYSTEM 은 없다 — 시스템 관리자(로그인 ID `admin` 한 계정)는 DB 에서만 만들고, 웹에서는 가입 · 승인 · 수정 · 삭제 · 역할 변경 모두 BE 가 403 으로 막는다. 계정 목록에는 "시스템 관리자" 배지로 보이고 상세는 보기만 한다.

"Admin 이면" 판정은 `Role.ADMIN` 직접 비교 대신 `isAdmin(role)`(ADMIN 또는 SYSTEM)을 쓴다. 기능별 노출은 그대로 `useFeatures` 로 한다 — 예: API 키 창(`ApiKeyModal`)의 "무제한" 체크는 `useFeatures("/admin").can("openapi_unlimited")`(시스템 관리자만), 사용 로그 탭은 `can("openapi_usage")`(Admin 이상).

## AuthPayload 타입

JWT access token을 디코딩하면 얻을 수 있는 payload 구조.

```ts
interface AuthPayload {
  sub: number; // 유저 idx
  id: string; // 로그인 ID
  name: string; // 이름
  role: RoleType; // 대문자 영어 문자열 ("SYSTEM" | "ADMIN" | "LEAD" | "MEMBER" | "GUEST")
  team: number | null; // Team idx (Guest 는 null)
  exp: number; // 만료 시각 (Unix timestamp, 초 단위)
}
```

## API 키

- 사용자가 프로필 메뉴 "API 키 관리"(`ApiKeyModal`)에서 발급한다. **공개 API(`/openapi/v1/*`) 전용**이다 — 내부 API(`/api/*`)는 키를 받지 않는다(401). 사용법은 Swagger `/openapi/docs`.
- 어떤 공개 API 를 누가 쓸 수 있는지·검색 최대 건수는 관리자 앱 "API 관리" 가 정한다. 관리자가 키를 폐기할 수도 있다.
- **키 범위**: 키를 만들 때 그 키로 부를 수 있는 공개 API 를 하나 이상 고른다(`POST` 본문 `endpoints`). 고를 수 있는 것은 `GET` 응답 `endpoints`(켜져 있고 내 역할 · 팀으로 쓸 수 있는 것, BE 가 거름). 범위 밖 호출은 openapi-service 가 403 `key_scope`. 만든 뒤에는 관리자가 관리자 앱 API 관리 → 키 탭(줄 → "쓸 수 있는 API" 창)에서 바꾼다 — 사용자 화면에는 바꾸는 기능이 없다. 범위는 역할 · 팀 권한을 넓히지 않는다.
- FE 는 키를 저장하거나 요청에 붙이지 않는다. 키는 외부 스크립트가 `X-API-Key` 헤더로 쓴다.
- 한도·최대 개수는 `GET /api/auth/api-keys` 의 `limits` 로 받아 표시한다.
- 키별 "무제한"(분당 · 하루 한도를 안 셈)은 **키를 만들 때만** 정한다 — API 키 창의 "무제한" 체크는 기능 `/admin` `openapi_unlimited`(시스템 관리자)가 있을 때만 보이고, BE(auth-service)도 아니면 403. 만든 뒤에는 바꿀 수 없다(그만 쓰려면 무효화 · 폐기). 관리자 앱 API 관리 키 탭은 "한도" 칸에 무제한을 표시만 한다. 호출 기록은 관리자 앱 "사용 로그" 탭(호출마다 한 줄 90일 + 일별 합계)에서 본다. 다른 사용자의 API 키 창은 바뀌지 않는다.
