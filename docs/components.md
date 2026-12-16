# 공통 UI 컴포넌트

`@common`에서 제공하는 UI 컴포넌트 사용법.

모든 컴포넌트는 인라인 스타일 기반이며 Tailwind/CSS 모듈 의존성이 없다.
공용 디자인 토큰(색상, 폰트, radius 등)은 `src/styles/theme.ts`에서 관리하며
런타임에는 `useThemeStore().theme`으로 구독해 다크모드 전환에 반응한다.

## 1. AppLayout

모든 앱(포털, 어드민 등)이 공유하는 표준 템플릿. 사이드바 + 헤더 + 메인 + 푸터 구조.

사이드바는 항상 렌더링되며 (상단 IRMS 브랜드 + 메뉴 + 하단 로그아웃),
헤더에는 햄버거(사이드바 접기/펼치기), `{appName} | {활성 그룹} | {title}` 브레드크럼, 프로필 메뉴, 다크모드 토글, 앱 런처가 있다.

앱 런처 오른쪽에 **알림 벨**(`NotificationBell`)이 있다. 공지사항·업데이트 내용·API 키 만료·가입 요청을 BE notice-service(`/api/notice/me`)에서 10초마다(창이 다시 활성화될 때도) 받아 오고, 안 읽은 게 있으면 아이콘 왼쪽 위에 빨간 점을 띄운다. 공지·업데이트는 누르면 읽음으로 기록되어 벨 목록에서 빠지고(포털 게시판에는 남음) 모달(`NoticeDetailModal`)로 본문을 연다. 키 만료·가입 요청은 **처리해야 할 일**이라 읽음이 없다 — 목록 맨 위에 있고, 키를 폐기하거나 가입을 승인·거절해 목록에서 빠질 때까지 빨간 점이 남는다(누르면 API 키 관리 모달 / 관리자 앱 가입 승인 화면). 키 항목 오른쪽은 만료 날짜("12/6 만료"). 벨을 열기만 해서는 읽음이 되지 않는다("모두 읽음"은 공지·업데이트만). 지난 글은 포털 첫 화면 게시판(`getBoard`)에서 본다. 앱에서 따로 할 일은 없다.
`{활성 그룹}`은 현재 경로가 그룹의 자식 중 하나와 매치될 때만 표시된다.
콘텐츠 영역은 좌측 정렬 최대 너비(기본 960px)이며, 앱 전체 최소 너비(기본 1180px) 이하에서는 페이지에 가로 스크롤이 생긴다.

```tsx
import { AppLayout } from "@common";

function UserListPage() {
  return (
    <AppLayout
      title="계정 목록"
      appName="ADMIN"
      sidebarItems={adminNavItems}
      version={__APP_VERSION__}
    >
      <h2>계정 목록</h2>
      <UserTable ... />
    </AppLayout>
  );
}
```

### 1.1. Props

| prop              | 타입            | 기본값     | 설명                                                                          |
| ----------------- | --------------- | ---------- | ----------------------------------------------------------------------------- |
| `title`           | `string`        | —          | 헤더에 `{appName} \| {활성 그룹} \| {title}` 형태로 표시되는 현재 페이지 이름 |
| `appName`         | `string`        | —          | 헤더 좌측 앱 이름 (예: `"ADMIN"`, `"PORTAL"`)                                 |
| `sidebarItems`    | `SidebarItem[]` | `[]`       | 사이드바 메뉴 항목. 빈 배열이면 브랜드 + 로그아웃만 표시                      |
| `hideSidebar`     | `boolean`       | `false`    | true면 사이드바 미표시 (예: 포털). 로그아웃은 프로필 메뉴에서 가능            |
| `version`         | `string`        | —          | 푸터 "Version X.X.X" 표시 (`__APP_VERSION__` 주입값)                          |
| `contentMaxWidth` | `string`        | `"960px"`  | 메인 영역 최대 너비. FHD 절반 브라우저에서 꽉 차는 크기                       |
| `appMinWidth`     | `string`        | `"1180px"` | 앱 최소 너비. 이보다 작으면 페이지 가로 스크롤 발생                           |
| `guide`           | `GuideConfig`   | —          | 화면 사용 안내 (1.3 참조). 주면 헤더에 `?` 버튼이 생긴다                       |
| `children`        | `ReactNode`     | —          | 메인 영역 콘텐츠                                                              |

### 1.2. SidebarItem

`SidebarItem = SidebarLeaf | SidebarGroup` 유니온.
1레벨(리프) 메뉴와 2레벨(그룹 + 자식들) 구조를 섞어서 배열로 전달할 수 있다.

**SidebarLeaf** (개별 메뉴)

| 필드    | 타입        | 설명                                      |
| ------- | ----------- | ----------------------------------------- |
| `label` | `string`    | 메뉴 표시 이름                            |
| `to`    | `string`    | 앱 basename 기준 이동 경로 (react-router) |
| `icon`  | `ReactNode` | (선택) SVG 등 아이콘 노드                 |

**SidebarGroup** (2레벨 묶음)

| 필드       | 타입            | 설명                                                       |
| ---------- | --------------- | ---------------------------------------------------------- |
| `label`    | `string`        | 그룹 표시 이름 (헤더 브레드크럼의 `{활성 그룹}`에도 사용)  |
| `icon`     | `ReactNode`     | (선택) 그룹 아이콘                                         |
| `children` | `SidebarLeaf[]` | 자식 메뉴 리스트                                           |

동작:

- 그룹 라벨을 클릭하면 `children[0].to`로 이동한다.
- 현재 경로가 자식 중 하나와 매치되면 헤더 브레드크럼에 그룹 라벨이 표시된다.
- 사이드바가 접힌 상태(collapsed)에서는 그룹 라벨이 숨겨지고 자식 아이템만 평면(아이콘만)으로 표시된다.

```ts
export const adminNavItems: SidebarItem[] = [
  {
    label: "계정 관리",
    icon: userIcon,
    children: [
      { label: "계정 목록", to: "/users", icon: userIcon },
      { label: "가입 승인", to: "/approval", icon: approvalIcon },
      { label: "차단 계정", to: "/blocked", icon: blockedIcon },
    ],
  },
];
```

사이드바 접힘 상태는 `IRMS_SIDEBAR_COLLAPSED` localStorage 키로 유지된다 (페이지 이동/새로고침 후에도 유지).

`AppLayout`은 `useAuthStore`, `useAppsStore`, `useThemeStore`를 직접 참조하므로
앱에서 store를 props로 전달하지 않는다.

---

### 1.3. 사용 안내 (GuideTour)

**서비스 중인 모든 화면은 `guide` 를 준다.** 사용자가 그 화면에 처음 오면 화면 나머지를 어둡게 하고 한 군데씩 밝히며 설명을 띄운다(이전·다음·건너뛰기, ←/→, Esc). 헤더 `?` 로 언제든 다시 연다.

```tsx
<AppLayout
  title="샘플 검색"
  appName="샘플"
  guide={{
    id: "sample/search",          // <앱>/<화면>. 본 기록 키. 내용을 크게 바꿔 다시 보여 줄 땐 "sample/search@2"
    steps: [
      { target: "sidebar", title: "메뉴", body: "..." },   // AppLayout 사이드바 메뉴
      { target: "sample-search", title: "검색", body: "..." },
    ],
  }}
>
  <div data-guide="sample-search">...</div>
</AppLayout>
```

- 대상은 `data-guide="<target>"` 로 단다. 공통 대상: `sidebar`, `header-apps`, `header-bell`, `header-profile`, `header-help`.
- `TableBlock`·`SearchBar` 는 `guide="<target>"` prop 으로 단다 (감싸는 div 를 더하면 flex 높이 계산이 깨진다).
- 화면에 없는 대상(권한으로 숨은 버튼, 데이터가 없어 안 그려진 표 등)의 단계는 건너뛴다 — 권한별로 안내를 따로 만들지 않는다.
- 헤더 설명(앱 이동·알림·내 메뉴)은 AppLayout 이 붙인다 — 자동으로 뜰 때는 사용자가 아직 어디서도 안 봤을 때만(`IRMS_GUIDE_SEEN:<idx>:header`), `?` 로 열면 항상. 마지막에 "안내 다시 보기"(`?`) 단계가 붙는다. 앱은 자기 화면 단계만 쓴다.
- 본 기록은 브라우저 localStorage `IRMS_GUIDE_SEEN:<사용자 idx>:<id>` (다른 PC·브라우저에서는 한 번 더 뜬다). "다음부터 자동으로 띄우지 않기"를 끄고 닫으면 다음에도 뜬다.
- 문구는 사용자 말로, 화면에서 보이는 이름 그대로 쓴다. 한 단계 두세 문장.
- 화면에 새 기능(버튼·영역)을 넣으면 그 화면 `guide` 에 단계를 추가하고, 꼭 다시 보여 줘야 하면 `id` 판을 올린다.

## 2. Avatar

사용자 이름을 기반으로 결정론적으로 생성되는 원형 아바타.
외부 이미지 없이 이니셜 + 배경색으로 그린다.

- 이니셜: 한글은 앞 2글자(1글자 이름은 그대로), 영문은 공백 분리 단어의 첫글자 최대 2개(대문자)
- 배경색: 이름 해시 → 10색 고정 팔레트에서 선택. 같은 이름은 항상 같은 색
- 다크모드 대응: light/dark 팔레트 2세트 (themeStore 구독)
- 빈 이름 fallback: `"?"` + 회색 배경

```tsx
import { Avatar } from "@common";

// 헤더 프로필 (기본 32px)
<Avatar name={user.name} />

// 상세 페이지
<Avatar name={user.name} size={80} />

// 툴팁 커스터마이즈
<Avatar name={user.name} size={32} title={`${user.name} 님`} />
```

### 2.1. Props

| prop    | 타입            | 기본값 | 설명                                                    |
| ------- | --------------- | ------ | ------------------------------------------------------- |
| `name`  | `string`        | —      | 이니셜 및 색상 산출 기준. 빈 문자열이면 `?` + 회색 배경 |
| `size`  | `number`        | `32`   | 지름(px). 폰트는 `size * 0.4`                           |
| `title` | `string`        | `name` | hover 툴팁. 기본은 `name`                               |
| `style` | `CSSProperties` | —      | 추가 스타일 (기본 스타일에 병합)                        |

---

## 3. Button

```tsx
import { Button } from "@common";

// primary (기본) — 파란색 배경
<Button onClick={handleClick}>저장</Button>

// secondary — 회색 배경
<Button variant="secondary" onClick={handleCancel}>취소</Button>

// 비활성화
<Button disabled>처리 중...</Button>

// style 오버라이드
<Button style={{ width: '100%' }}>전체 너비</Button>
```

### 3.1. Props

| prop      | 타입                       | 기본값      | 설명                                              |
| --------- | -------------------------- | ----------- | ------------------------------------------------- |
| `variant` | `'primary' \| 'secondary'` | `'primary'` | 버튼 스타일                                       |
| `style`   | `CSSProperties`            | —           | 추가 스타일 (기본 스타일에 병합)                  |
| 기타      | `ButtonHTMLAttributes`     | —           | `onClick`, `type`, `disabled` 등 모든 button 속성 |

---

## 4. Input

```tsx
import { Input } from "@common";

// 기본
<Input
  label="이름"
  value={name}
  onChange={(e) => setName(e.target.value)}
/>

// 에러 상태
<Input
  label="이메일"
  type="email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  error="올바른 이메일 형식이 아닙니다"
/>
```

### 4.1. Props

| prop    | 타입                  | 기본값 | 설명                                          |
| ------- | --------------------- | ------ | --------------------------------------------- |
| `label` | `string`              | —      | 입력 필드 위 라벨                             |
| `error` | `string`              | —      | 에러 메시지 (빨간색 테두리 + 메시지 표시)     |
| 기타    | `InputHTMLAttributes` | —      | `type`, `value`, `onChange`, `placeholder` 등 |

---

## 5. Modal

```tsx
import { Modal } from "@common";

const [isOpen, setIsOpen] = useState(false);

<Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="확인">
  <p>삭제하시겠습니까?</p>
  <Button onClick={() => setIsOpen(false)}>닫기</Button>
</Modal>;
```

### 5.1. Props

| prop       | 타입         | 설명                        |
| ---------- | ------------ | --------------------------- |
| `isOpen`   | `boolean`    | `false`이면 렌더링하지 않음 |
| `onClose`  | `() => void` | 배경 클릭 시 호출           |
| `title`    | `string`     | 모달 상단 제목              |
| `children` | `ReactNode`  | 모달 본문                   |
| `maxWidth` | `number \| string` | 본문 최대 너비. 기본 `480` (px) |

배경 클릭 시 `onClose` 호출. 모달 내부 클릭은 이벤트 전파가 막힌다.

### 5.2. ApiKeyModal

프로필 메뉴 "API 키 관리" 가 여는 모달. `GET/POST/DELETE /api/auth/api-keys` 를 호출한다.

- 상단에 공개 API 사용법 문서(Swagger `/openapi/docs`, 새 탭) 링크와, BE 가 내려준 요청자 역할의 한도(`limits`) 한 줄 — 분당·일간, `search_max_results`("검색 한 번에 최대 N건", null 이면 "검색 꺼짐"). 숫자를 하드코딩하지 않는다.
- 앱을 고르지 않는다. 키는 공개 API 전용이고 쓸 수 있는 API 는 관리자가 "API 관리" 에서 정한다. 만든 직후 Swagger 안내(오른쪽 위 Authorize 에 키를 넣어 바로 실행, "Swagger 열기" 링크)를 보여 준다.
- 관리자가 폐기한 키(`revoked_by_admin`)는 상태 "관리자가 폐기", 복사 없음, "목록에서 지우기" 만. 활성 개수에 세지 않는다.
- 키 전문은 생성 직후 한 번만 보여준다. 전문이 떠 있는 동안은 배경 클릭으로 닫히지 않으며, "확인했습니다" 를 눌러야 사라진다.
- 무효화는 버튼 2단계(무효화 → 정말 무효화). 브라우저 `confirm()` 을 쓰지 않는다.
- 활성 키가 `limits.max_active` 개면 생성 폼을 비활성화한다.
- "무제한" 체크(분당 · 하루 한도를 안 셈)는 `useFeatures("/admin").can("openapi_unlimited")`(시스템 관리자)일 때만 보인다. 체크하면 `POST` 에 `unlimited: true`. 만든 뒤에는 바꿀 수 없다. 목록의 무제한 키는 이름 옆 "무제한" 칩, 오늘 사용량은 한도 없이 숫자만.

---

## 6. Theme

디자인 토큰은 `src/styles/theme.ts`에서 관리한다.
런타임에는 `useThemeStore`를 통해 light/dark 테마를 선택한다.

```tsx
import { useThemeStore } from "@common";

function MyCard() {
  const { theme } = useThemeStore();
  return (
    <div
      style={{
        backgroundColor: theme.colors.surface,
        color: theme.colors.text,
        borderRadius: theme.radius.md,
        boxShadow: theme.shadow.card,
      }}
    >
      ...
    </div>
  );
}
```

### 6.1. 테마 구조

- `theme.fontFamily`
- `theme.colors` — `pageBackground`, `surface`, `primary`, `text`, `danger`, `sidebarBackground` 등
- `theme.radius` — `sm`, `md`, `lg`
- `theme.shadow.card`
- `theme.layout` — `contentMaxWidth`, `sideNavWidth`

### 6.2. 정적 참조 (특수 케이스만)

모듈 레벨 상수에서 색상이 필요하고 다크모드 반영이 불필요한 경우에만 `theme`(= `lightTheme` alias)를 정적 import할 수 있다. 일반 UI 코드는 `useThemeStore().theme`을 사용한다.

```tsx
import { lightTheme, darkTheme, theme } from "@common";
```

자세한 다크모드 상태 관리는 [stores.md](stores.md)의 themeStore 섹션 참조.

---

## 7. LoginForm / SignupForm

각각 `LoginPage`, `SignupPage` 내부에서 사용하는 폼 컴포넌트. 직접 사용할 일은 거의 없다.

```tsx
import { LoginForm } from "@common";

<LoginForm
  onSubmit={(id, password) => handleLogin(id, password)}
  loading={isLoading}
  error={errorMessage}
/>;
```

### 7.1. Props

| prop       | 타입                                     | 설명                                           |
| ---------- | ---------------------------------------- | ---------------------------------------------- |
| `onSubmit` | `(id: string, password: string) => void` | 폼 submit 시 호출 (LoginForm)                  |
| `loading`  | `boolean`                                | `true`이면 버튼 비활성화 + "로그인 중..." 표시 |
| `error`    | `string \| null`                         | 에러 메시지 표시                               |
