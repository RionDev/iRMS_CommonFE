# @irms/common — 모듈 상세

공통 모듈의 export 목록과 규칙. 앱 구현 시 이 파일을 먼저 확인한다.

## Export 목록 (`src/index.ts`)

### Pages

| export       | 파일                   | 역할                                                        |
| ------------ | ---------------------- | ----------------------------------------------------------- |
| `LoginPage`  | `pages/LoginPage.tsx`  | 로그인 화면(왼쪽 남색 판 + 입력), 인증 처리, 로그인 후 원래 경로로 redirect |
| `SignupPage` | `pages/SignupPage.tsx` | 회원가입 폼 렌더링, 가입 처리                               |

### Components

| export                | 파일                               | Props / 설명                                                                                    |
| --------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------- |
| `AppCenterMessage`    | `components/AppCenterMessage.tsx`  | 앱 영역(`<main>`) 전체 중앙에 텍스트. 페이지 전체 placeholder 용. `docs/layout.md` 참조.        |
| `AppLayout`           | `components/AppLayout.tsx`         | 메뉴(앱 아이콘 · 앱 이름) + 머리 띠(화면 아이콘 · 제목 · `description`) + 앱 영역 + 바닥글. 창 높이 고정 |
| `Avatar`              | `components/Avatar.tsx`            | 이름 기반 이니셜 원형 아바타 (해시 색상)                                                        |
| `Button`              | `components/Button.tsx`            | `variant?: 'primary'\|'secondary'\|'ghost'\|'danger'`, `size?: 'md'\|'sm'`, `busy?`, `busyLabel?`, `icon?` + button 속성 (ref 전달) |
| `Chips`               | `components/Chips.tsx`             | 누르는 칩 묶음 — `value`(하나) 또는 `values`(여러 개), 고른 칩 연한 파랑 + ✓ |
| `ConfirmModal`        | `components/ConfirmModal.tsx`      | 확인 · 취소 창 — 처음 포커스 취소, 실패하면 창 안에 오류, `danger` 빨간 단추 |
| `ErrorBanner`         | `components/ErrorBanner.tsx`       | 빨간 오류 띠 + 다시 시도 |
| `Icon`                | `components/Icon.tsx`              | 공통 선 아이콘 (`name`, `size?`, `stroke?`) |
| `PagedTable` · `staticNav` | `components/PagedTable.tsx`   | 표 카드 한 벌(toolbar · 오류 띠 · 표 · 빈 목록 · 쪽 넘김). `docs/components.md` 8.1 |
| `StatusBadge` · `Chip` | `components/StatusBadge.tsx`      | 상태 배지(tone) · 회색 꼬리표 |
| `TagRow`              | `components/TagRow.tsx`            | 표 카드 안 태그 거르기 띠 (한 줄 + N개 더 · 태그 풀기) |
| `GlobalStyle`         | `styles/GlobalStyle.tsx`           | 전역 CSS(글꼴 · 포커스 고리 · 올림). AppLayout · 로그인 화면이 그린다 |
| `ChangePasswordModal` | `components/AppLayout.tsx`         | 본인 비밀번호 변경 모달. AppLayout 내부에서 쓰이나 외부에서도 재사용 가능.                      |
| `Input`               | `components/Input.tsx`             | `label?`, `error?`, `invalid?`(테두리만 빨강), `hint?`(아래 회색 한 줄) + 기본 input 속성       |
| `NotificationBell`    | `components/NotificationBell.tsx`  | 헤더 알림 벨 (AppLayout 이 앱 런처 옆에 둔다). 공지·업데이트·키 만료·가입 요청, 안 읽음이면 오른쪽 위 빨간 점. BE notice-service `/api/notice/me*` |
| `GuideTour`           | `components/GuideTour.tsx`         | 화면 사용 안내(단계별 강조). 보통 직접 안 쓰고 `AppLayout` `guide` prop 으로 준다. `HEADER_GUIDE_STEPS`·`HELP_GUIDE_STEP`, 타입 `GuideConfig`·`GuideStep`. `docs/components.md` 1.3 |
| `HeaderIconButton`    | `components/HeaderIconButton.tsx`  | 머리 띠(흰 바탕) 아이콘 버튼 36px (`tooltip` 이 title · aria-label, `expanded?`, `dot?`) |
| `Modal`               | `components/Modal.tsx`             | `isOpen`, `onClose`, `title`, `icon?`(제목 앞), `children`, `maxWidth?`(기본 480), `staticBackdrop?` |
| `ApiKeyModal`         | `components/ApiKeyModal.tsx`       | 내 API 키 목록·생성(전문 1회 표시)·무효화 모달. 프로필 메뉴 "API 키 관리" 가 연다.            |
| `ApiScopePicker`      | `components/ApiScopePicker.tsx`    | 공개 API 키 "쓸 수 있는 API" 고르기(묶음별 한 줄 · 묶음 전체 · note 꼬리표). 새 키 창 · 관리자 키 범위 창 |
| `CertGuideModal`      | `components/CertGuideModal.tsx`    | 사내 CA 인증서 받기 · 지문 · OS별(Windows/macOS/Linux) 설치 안내 모달. 프로필 메뉴 "인증서 설치" · 로그인 화면 링크가 연다(로그인 없이). 파일은 포털 정적 `/ca/irms-ca.crt` (`CA_CERT_URL`) |
| `Pagination`          | `components/Pagination.tsx`        | 쪽 넘김 줄 48px — 왼쪽 총 건수(`summary?`), 가운데 `‹ 3 / 25 ›`, 오른쪽 `extra?`. `total=0` 이어도 자리 유지 |
| `SearchBar`           | `components/SearchBar.tsx`         | 검색 줄 56px `[조건] [검색] [초기화] … [actions]`. `inCard` 면 표 카드 맨 위. `onSearch`, `onReset?`, `actions?` |
| `SearchSelect`        | `components/SearchSelect.tsx`      | 검색 블록용 compact `<select>` 스타일 래퍼                                                      |
| `SearchInput`         | `components/SearchInput.tsx`       | 검색 블록용 compact `<input>` 스타일 래퍼                                                       |
| `LoginForm`           | `components/LoginForm.tsx`         | `onSubmit`, `loading?`, `error?` — LoginPage 내부용                                             |
| `SignupForm`          | `components/SignupForm.tsx`        | `onSubmit`, `loading?`, `error?` — SignupPage 내부용                                            |
| `TableBlock`          | `components/TableBlock.tsx`        | 표 카드(테두리 1px, 안쪽 여백 0, flex column, overflow hidden). `ref` 전달 지원. |
| `TableEmptyState`     | `components/TableEmptyState.tsx`   | TableBlock 바디 중앙 메시지(로딩/빈 상태). `docs/layout.md` 참조.                               |
| `lightTheme`          | `styles/theme.ts`                  | Light 테마 객체                                                                                 |
| `darkTheme`           | `styles/theme.ts`                  | Dark 테마 객체                                                                                  |
| `theme`               | `styles/theme.ts`                  | `lightTheme` alias (정적; 런타임 다크모드 반영 안 됨)                                           |

### Hooks

| export              | 파일                         | 반환값                                                                                             |
| ------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------- |
| `useAuth`           | `hooks/useAuth.ts`           | `{ user, isAuthenticated, logout }` — 미인증 시 `/login`으로 redirect                              |
| `useAppAccess`      | `hooks/useAuth.ts`           | `user` — `appsStore`에서 앱 경로 접근 권한 확인, 미허용 시 포털로 redirect                         |
| `useFeatures`       | `hooks/useFeatures.ts`       | `{ can(key), loaded, features }` — 앱 안의 기능 권한. 쓸 수 없는 기능의 버튼·메뉴를 숨긴다 (`docs/auth.md`) |
| `useApi`            | `hooks/useApi.ts`            | `{ data, loading, error, execute }` — fetcher 함수 래핑                                            |
| `useFixedPageSize`  | `hooks/useFixedPageSize.ts`  | 고정 레이아웃 기반 pageSize 계산(마운트 시 1회). `LAYOUT` 상수와 함께 사용.                        |
| `usePaginated`      | `hooks/usePaginated.ts`      | 누적형 페이지네이션 (무한 스크롤/더보기). `{ items, loading, error, hasMore, loadMore, reset }`    |
| `usePagedNav`       | `hooks/usePagedNav.ts`       | 이전/다음 + 페이지 번호. `{ items, page, totalPages, total, hasPrev, hasNext, next, prev, reset }` |

### Services

| export                | 파일                        | 함수                                            |
| --------------------- | --------------------------- | ----------------------------------------------- |
| `apiClient` (default) | `services/apiClient.ts`     | Axios 인스턴스 (토큰 자동 첨부, 401 시 refresh) |
| `login`               | `services/authService.ts`   | `POST /api/auth/login`                          |
| `refresh`             | `services/authService.ts`   | `POST /api/auth/refresh`                        |
| `logout`              | `services/authService.ts`   | `POST /api/auth/logout`                         |
| `listApiKeys`         | `services/apiKeyService.ts` | `GET /api/auth/api-keys`                        |
| `createApiKey`        | `services/apiKeyService.ts` | `POST /api/auth/api-keys`                       |
| `revokeApiKey`        | `services/apiKeyService.ts` | `DELETE /api/auth/api-keys/{idx}`               |
| `getInbox`            | `services/notificationService.ts` | `GET /api/notice/me` — 내 알림 (최근 30일)   |
| `markRead`            | `services/notificationService.ts` | `POST /api/notice/me/read`                     |
| `getNoticeDetail`     | `services/notificationService.ts` | `GET /api/notice/me/notices/{idx}`             |
| `signup`              | `services/signupService.ts` | `POST /api/user/register`                       |

### Stores

| export          | 파일                   | 상태/액션                                                              |
| --------------- | ---------------------- | ---------------------------------------------------------------------- |
| `useAppsStore`  | `stores/appsStore.ts`  | `apps`, `loaded`, `fetchApps()`, `clear()` — 접근 가능 앱 목록         |
| `useFeaturesStore` | `stores/featuresStore.ts` | `byPath[path]`, `fetchFeatures(path)`, `clear()` — 앱별 쓸 수 있는 기능 키 캐시 (`GET /api/app/me/features`) |
| `useAuthStore`  | `stores/authStore.ts`  | `user`, `isAuthenticated`, `login(tokens)`, `logout()`, `initialize()` |
| `useThemeStore` | `stores/themeStore.ts` | `isDarkMode`, `theme`, `toggleDarkMode()`, `setDarkMode()` — 다크모드  |

### Types

| export           | 파일                       | 설명                                                         |
| ---------------- | -------------------------- | ------------------------------------------------------------ |
| `User`           | `types/auth.ts`            | DB 유저 전체 필드                                            |
| `VUser`          | `types/auth.ts`            | 뷰용 유저 (v_users 기반; role/team/status 모두 name 문자열)  |
| `TokenPair`      | `types/auth.ts`            | `access_token`, `refresh_token`                              |
| `AuthPayload`    | `types/auth.ts`            | JWT 디코딩 결과 (`sub`, `id`, `name`, `role`, `team`, `exp`) |
| `LoginRequest`   | `types/auth.ts`            | `id`, `password`                                             |
| `LoginResponse`  | `types/auth.ts`            | `access_token`, `refresh_token` (현재 `TokenPair` 와 동일)   |
| `ApiKeyItem`     | `types/apiKey.ts`          | 키 목록 항목 (`key_prefix`, `usage_today` 등, 전문 없음)      |
| `ApiKeyLimits`   | `types/apiKey.ts`          | `per_minute`, `per_day`, `max_active`, `unlimited_allowed`, `search_max_results` |
| `ApiKeyListResponse` | `types/apiKey.ts`      | `limits`(역할별), `api_keys[]` (`revoked_by_admin` · `endpoints` 포함), `endpoints`(고를 수 있는 API) |
| `ApiEndpointChoice` | `types/apiKey.ts`       | 고를 수 있는 공개 API `{ key, name, group, note? }`           |
| `CreateApiKeyRequest` | `types/apiKey.ts`     | `name`, `expires_in_days?`, `unlimited?`, `endpoints`(쓸 수 있는 API, 하나 이상) |
| `CreateApiKeyResponse` | `types/apiKey.ts`    | 생성 응답. `key` 전문은 여기서만                             |
| `AppInfo`        | `stores/appsStore.ts`      | `{ idx, path, name }` — 앱 정보 타입                         |
| `SignupRequest`  | `types/signup.ts`          | 회원가입 요청 타입                                           |
| `SignupResponse` | `types/signup.ts`          | 회원가입 응답 타입                                           |
| `SidebarItem`    | `components/AppLayout.tsx` | `SidebarLeaf` 또는 `SidebarGroup` 유니온 — 사이드바 메뉴     |
| `SidebarLeaf`    | `components/AppLayout.tsx` | `{ label, to, icon? }` — 개별 메뉴                           |
| `SidebarGroup`   | `components/AppLayout.tsx` | `{ label, icon?, children: SidebarLeaf[] }` — 2레벨 그룹     |
| `RoleType`       | `types/constants.ts`       | `"ADMIN" \| "LEAD" \| "MEMBER" \| "GUEST"` 유니온 타입       |
| `TeamType`       | `types/constants.ts`       | `"ENGINE" \| "ANALYST"` 유니온 타입                          |
| `Theme`          | `styles/theme.ts`          | 테마 객체 타입 (`fontFamily`, `colors`, `radius` 등)         |
| `ThemeColors`    | `styles/theme.ts`          | 테마 색상 토큰 타입                                          |

### Constants

| export                | 파일                          | 설명                                                                                                  |
| --------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------- |
| `Role`                | `types/constants.ts`          | `{ ADMIN, LEAD, MEMBER, GUEST }` — 값은 대문자 string                                                 |
| `ROLE_LABEL`          | `types/constants.ts`          | `RoleType` → 한국어 표시 라벨 (예: `ADMIN` → `관리자`)                                                |
| `ROLE_OPTIONS`        | `types/constants.ts`          | 관리자 편집 폼용 전체 option 배열                                                                     |
| `SIGNUP_ROLE_OPTIONS` | `types/constants.ts`          | 자가 가입 폼용 option (MEMBER/GUEST 만)                                                               |
| `Team`                | `types/constants.ts`          | `{ ENGINE, ANALYST }` — 값은 대문자 string                                                            |
| `TEAM_LABEL`          | `types/constants.ts`          | `TeamType` → 한국어 표시 라벨                                                                         |
| `TEAM_OPTIONS`        | `types/constants.ts`          | `<option>` 생성용 전체 option 배열                                                                    |
| `Status`              | `types/constants.ts`          | `{ PENDING, ACTIVE, INACTIVE }` — 값은 대문자 string                                                  |
| `STATUS_LABEL`        | `types/constants.ts`          | `StatusType` → 한국어 표시 라벨                                                                       |
| `STATUS_CODE`         | `types/constants.ts`          | `StatusType` → DB idx (int). update 요청 전송용.                                                      |
| `STATUS_OPTIONS`      | `types/constants.ts`          | `<option>` 생성용 전체 option 배열                                                                    |
| `LAYOUT`              | `hooks/useFixedPageSize.ts`   | `{ HEADER_H 64, FOOTER_H 40, MAIN_PAD_Y 48, SEARCHBAR_H 56, SEARCHBAR_MARGIN 16, FILTER_ROW_H 40, TABLE_BLOCK_BORDER_Y 2, PAGINATION_H 48 }` — 고정 높이 상수 (`docs/layout.md`) |

### Utils

| export            | 파일               | 설명                                                          |
| ----------------- | ------------------ | ------------------------------------------------------------- |
| `getAccessToken`  | `utils/token.ts`   | localStorage에서 access token 읽기                            |
| `getRefreshToken` | `utils/token.ts`   | localStorage에서 refresh token 읽기                           |
| `saveTokens`      | `utils/token.ts`   | access/refresh token localStorage 저장                        |
| `clearTokens`     | `utils/token.ts`   | access/refresh token localStorage 삭제                        |
| `decodeToken`     | `utils/token.ts`   | JWT payload 디코딩 → `AuthPayload`                            |
| `defaultErrorText` | `utils/errorText.ts` | API 오류 → 한 줄 (BE `detail` 그대로). `ConfirmModal` 기본 |
| `hasAppAccess`    | `utils/appPath.ts` | 접근 가능 앱 목록에 특정 경로가 포함되는지 판정 (경로 정규화) |
| `EXPIRY_OPTIONS`  | `utils/apiKeyFormat.ts` | 키 만료 선택지 (30/90/180일/무기한)                      |
| `expiryOptionsFor` | `utils/apiKeyFormat.ts` | 역할별 만료 선택지 (`limits.unlimited_allowed` false=GUEST 면 무기한 제외) |
| `formatUsage`     | `utils/apiKeyFormat.ts` | `"1,234 / 5,000"` (한도로 캡)                            |
| `formatDate`      | `utils/apiKeyFormat.ts` | ISO → `YYYY-MM-DD`, null 이면 대체 문구                  |
| `openapiDocsUrl`  | `utils/apiKeyFormat.ts` | 공개 API Swagger 주소 (`<base>/openapi/docs`)            |
| `apiBaseUrl`      | `utils/apiKeyFormat.ts` | `VITE_API_BASE_URL` 또는 현재 origin                     |

## 규칙

- 앱에서 Axios 인스턴스를 직접 생성하지 않는다 — `apiClient` 사용
- 앱에서 인증 상태를 별도 store로 관리하지 않는다 — `useAuthStore` 사용
- 앱에서 로그인 페이지를 별도 구현하지 않는다 — `LoginPage` 사용
- 앱에서 `useAuth`, `useAppAccess`를 재구현하지 않는다
- 앱 접근 권한은 `useAppAccess(path)`로 검사한다 — DB `apps` 테이블 기반
- 앱 안의 기능 노출은 `useFeatures(path).can(key)`로 정한다 — DB `app_features` 기반. 숨기기만 하고 차단은 BE가 한다
- `AppLayout`은 `useAuthStore`, `useAppsStore`, `useThemeStore`를 직접 참조하므로 앱에서 store를 props로 전달하지 않아도 된다
- 앱 내부 페이지/컴포넌트는 `theme`를 정적 import 하지 않고 `useThemeStore().theme`로 구독해 다크모드 전환에 반응한다
- 서비스 중인 화면은 `AppLayout` `guide` 로 사용 안내를 준다 — 화면에 기능을 더하면 안내 단계도 같이 고친다 (`docs/components.md` 1.3)
- 페이지 이름은 `AppLayout`의 `title` prop으로만 표시한다 — body 최상단에 같은 제목(`<h2>`)을 다시 출력하지 않는다 (머리 띠 `h1` 에 이미 나온다). 서비스 중인 화면은 `description` 으로 설명 한 줄을 준다
- 표 화면은 `PagedTable`(검색 줄 `SearchBar inCard` 를 `toolbar` 로) 하나로 조립한다 — 앱에 `PagedTable` · `ConfirmModal` · `StatusBadge` · `Chips` 사본을 두지 않는다 (`docs/components.md` 8장)
- 색은 상태에만 — 태그 · 분류는 회색 `Chip`, 상태는 `StatusBadge`. 선택 · 올림은 `primarySoft` (`docs/theme.md`)
- **Role은 대문자 영어 문자열**(`"ADMIN" | "LEAD" | "MEMBER" | "GUEST"`)로 주고받는다 — BE/JWT/FE 공통 규약. 숫자 변환 금지. 사용자 표시 문구는 `ROLE_LABEL` 로 조회한다.
- **Team도 대문자 영어 문자열**(`"ENGINE" | "ANALYST"`)로 주고받는다 — BE/JWT/FE 공통 규약. 숫자 변환 금지. 사용자 표시 문구는 `TEAM_LABEL` 로 조회한다.
- `initialize()`는 앱 진입점(`main.tsx` 또는 `App.tsx`)에서 최초 1회 호출한다

## 정책 문서

상세 사용법은 `docs/` 참조:

- [docs/components.md](docs/components.md)
- [docs/layout.md](docs/layout.md) — 레이아웃 영역 정의 및 중앙 메시지 배치 정책
- [docs/theme.md](docs/theme.md) — 라이트/다크 팔레트 및 디자인 가이드
- [docs/auth.md](docs/auth.md)
- [docs/api-client.md](docs/api-client.md)
- [docs/pagination.md](docs/pagination.md)
- [docs/stores.md](docs/stores.md)
