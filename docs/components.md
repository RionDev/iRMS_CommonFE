# 공통 UI 컴포넌트

`@common`에서 제공하는 UI 컴포넌트 사용법.

모든 컴포넌트는 인라인 스타일 기반이며 Tailwind/CSS 모듈 의존성이 없다.
공용 디자인 토큰(색상, 폰트, radius 등)은 `src/styles/theme.ts`에서 관리하며
런타임에는 `useThemeStore().theme`으로 구독해 다크모드 전환에 반응한다.

## 1. AppLayout

모든 앱(포털, 어드민 등)이 공유하는 표준 틀. 메뉴(사이드바) + 머리 띠 + 앱 영역 + 바닥글. 창 높이에 맞고 넘치는 본문은 앱 영역 안에서 스크롤된다 (`layout.md`).

- **메뉴 맨 위**: 앱 아이콘 타일 + "iRMS" + 앱 이름(누르면 포털) + 접기 단추. 앱 아이콘은 주소로 앱 목록에서 찾는다(`appIcon` 으로 바꿀 수 있다). 맨 아래 로그아웃
- **머리 띠**: 화면 아이콘 타일(연한 파랑) + 제목 `h1`(메뉴 묶음 안 화면이면 `{묶음} › {title}`) + 설명 한 줄(`description`). 화면 아이콘은 지금 메뉴 항목의 `icon`(없으면 `icon` prop). 오른쪽 사용 안내 `?`(guide 가 있을 때) · 앱 목록 · 알림 · 밝기 · 내 메뉴
- 브라우저 탭 제목은 `{title} - {appName} · iRMS`

오른쪽 **알림 벨**(`NotificationBell`)은 공지사항·업데이트 내용·API 키 만료·가입 요청을 BE notice-service(`/api/notice/me`)에서 10초마다(창이 다시 활성화될 때도) 받아 오고, 안 읽은 게 있으면 아이콘 오른쪽 위에 빨간 점을 띄운다. 공지·업데이트는 누르면 읽음으로 기록되어 벨 목록에서 빠지고(포털 게시판에는 남음) 모달(`NoticeDetailModal`)로 본문을 연다. 키 만료·가입 요청은 **처리해야 할 일**이라 읽음이 없다 — 목록 맨 위에 있고, 키를 폐기하거나 가입을 승인·거절해 목록에서 빠질 때까지 빨간 점이 남는다(누르면 API 키 관리 모달 / 관리자 앱 가입 승인 화면). 키 항목 오른쪽은 만료 날짜("12/6 만료"). 벨을 열기만 해서는 읽음이 되지 않는다("모두 읽음"은 공지·업데이트만, 흐린 작은 단추 — 읽을 것이 없으면 꺼짐). 줄은 40px, 앞에 종류 회색 꼬리표(공지 · 업데이트 · 키 · 가입), 안 읽은 줄은 굵게. 앱 목록(⋮⋮)은 지금 앱 칸을 연한 파랑으로(포털에서는 "포털" 칸), 이름 · 아이콘은 포털 첫 화면 앱 단추와 같게("관리자 설정"). 프로필 메뉴는 로그아웃 위에 구분선. 프로필 창들(비밀번호 변경 · API 키 관리 · 공지 본문)은 공통 창 규칙 — 아래 줄 오른쪽에 취소 · 주 단추(또는 닫기), 실패는 입력 위 빨간 상자. 지난 글은 포털 첫 화면 게시판(`getBoard`)에서 본다. 앱에서 따로 할 일은 없다.

```tsx
import { AppLayout } from "@common";

function DocsPage() {
  return (
    <AppLayout
      title="문서"
      description="팀 문서를 찾고, 올리고, 받습니다"
      appName="문서 도서관"
      sidebarItems={libraryNavItems}
      version={__APP_VERSION__}
      guide={DOCS_GUIDE}
    >
      <PagedTable … />
    </AppLayout>
  );
}
```

### 1.1. Props

| prop              | 타입            | 기본값     | 설명 |
| ----------------- | --------------- | ---------- | ---- |
| `title`           | `string`        | —          | 머리 띠 제목. 생략하면 앱 이름 |
| `description`     | `string`        | —          | 머리 띠 설명 한 줄 — 이 화면에서 무엇을 하는지 사용자 말로. **서비스 중인 화면은 준다** |
| `icon`            | `ReactNode`     | 메뉴 아이콘 | 머리 띠 화면 아이콘 (메뉴에 없는 화면 — 상세 등) |
| `appName`         | `string`        | —          | 메뉴 맨 위 앱 이름 (예: `"문서 도서관"`) |
| `appIcon`         | `ReactNode`     | 앱 목록에서 | 메뉴 맨 위 앱 아이콘 |
| `sidebarItems`    | `SidebarItem[]` | `[]`       | 메뉴 항목. 빈 배열이면 앱 이름 + 로그아웃만 |
| `hideSidebar`     | `boolean`       | `false`    | 메뉴 없이(포털). 머리 띠 왼쪽에 앱 아이콘 · 앱 이름이 온다. 로그아웃은 내 메뉴 |
| `version`         | `string`        | —          | 바닥글 `v1.0.0` (`__APP_VERSION__` 주입값) |
| `contentMaxWidth` | `string`        | `"none"`   | 앱 영역 최대 너비. 넓은 화면에서도 꽉 채우는 게 기본, 글 위주 폼만 `"960px"` 처럼 줄인다 |
| `appMinWidth`     | `string`        | `"1180px"` | 앱 최소 너비. 이보다 작으면 가로 스크롤 |
| `guide`           | `GuideConfig`   | —          | 화면 사용 안내 (1.3 참조). 주면 머리 띠에 `?` 버튼이 생긴다 |
| `children`        | `ReactNode`     | —          | 앱 영역 콘텐츠 |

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
| `label`    | `string`        | 묶음 이름 (머리 띠 제목 앞 `{묶음} ›` 에도 쓰임)            |
| `icon`     | `ReactNode`     | (선택) 그룹 아이콘                                         |
| `children` | `SidebarLeaf[]` | 자식 메뉴 리스트                                           |

동작:

- 묶음 이름은 누를 수 없는 작은 머리글이다. 자식이 들여 써진다.
- 현재 경로가 자식 중 하나와 맞으면 머리 띠 제목 앞에 `{묶음} ›` 가 붙는다.
- 현재 메뉴는 가장 긴(구체적인) 경로가 맞는 항목 하나다 — 연한 파랑 바탕, 흰 글자, 하늘색 아이콘.
- 메뉴를 접으면 묶음 이름이 숨고 자식은 아이콘만(이름은 툴팁), 묶음 사이는 가는 선.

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

<Button onClick={save}>저장</Button>                          // primary — 화면의 주 동작 하나
<Button variant="secondary" onClick={download}>받기</Button>   // 흰 바탕 회색 테두리
<Button variant="ghost" onClick={reset}>초기화</Button>        // 글자만 — 초기화 · 닫기 · 접기
<Button variant="danger" onClick={remove}>삭제</Button>        // 되돌릴 수 없는 동작 확정
<Button size="sm" icon="plus">태그 추가</Button>               // 28px, 공통 Icon 이름
<Button busy={saving} busyLabel="저장 중…">저장</Button>        // 처리 중 — 누를 수 없고 회전 표시
```

### 3.1. Props

| prop        | 타입                                              | 기본값      | 설명 |
| ----------- | ------------------------------------------------- | ----------- | ---- |
| `variant`   | `'primary' \| 'secondary' \| 'ghost' \| 'danger'` | `'primary'` | 모양 |
| `size`      | `'md' \| 'sm'`                                    | `'md'`      | 높이 32 / 28 |
| `busy`      | `boolean`                                         | `false`     | 처리 중 (disabled + 회전 아이콘) |
| `busyLabel` | `ReactNode`                                       | —           | 처리 중 글자 |
| `icon`      | `string`                                          | —           | 글자 앞 공통 아이콘 (`Icon` 이름) |
| `style`     | `CSSProperties`                                   | —           | 추가 스타일 |
| 기타        | `ButtonHTMLAttributes`                            | —           | `onClick`, `type`, `disabled`, `ref` 등 |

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
| `invalid` | `boolean`           | —      | 문구 없이 테두리만 빨갛게 (오류 문구를 다른 곳에 보일 때) |
| `hint`  | `string`              | —      | 칸 아래 회색 안내 한 줄 (`error` 가 있으면 숨김) |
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
| `icon`     | `ReactNode`  | 제목 앞 아이콘 (색은 넘기는 쪽이 정함). 예: 승인 대기 시계, 가입 신청 완료 ✓ |
| `staticBackdrop` | `boolean` | `true` 면 바깥 클릭으로 안 닫힘 |
| `children` | `ReactNode`  | 모달 본문                   |
| `maxWidth` | `number \| string` | 본문 최대 너비. 기본 `480` (px) |

배경 클릭 시 `onClose` 호출. 모달 내부 클릭은 이벤트 전파가 막힌다.

### 5.2. ApiKeyModal · ApiScopePicker

프로필 메뉴 "API 키 관리" 가 여는 모달. `GET/POST/DELETE /api/auth/api-keys` 를 호출한다.

- 상단에 공개 API 사용법 문서(Swagger `/openapi/docs`, 새 탭) 링크와, BE 가 내려준 요청자 역할의 한도(`limits`) 한 줄 — 분당·일간, `search_max_results`("검색 한 번에 최대 N건", null 이면 "검색 꺼짐"). 숫자를 하드코딩하지 않는다.
- 앱을 고르지 않는다. 키는 공개 API 전용이다. 새 키 줄 아래 **쓸 수 있는 API** 상자에서 그 키로 부를 API 를 고른다 — `GET` 응답 `endpoints` 를 `group`(샘플 · 패턴)별 한 줄로, 묶음마다 "전체"(일부만 고르면 반쯤 체크). 이름과 API 하나 이상이 있어야 만들기가 켜지고, 보내는 순서는 목록 순서. 고를 것이 없으면 "지금 내 권한으로 쓸 수 있는 공개 API 가 없습니다." 목록 이름 아래 둘째 줄에 그 키로 쓸 수 있는 API(모두면 "전체 API"). 만들기 400 은 BE 문구 그대로 빨간 상자. 만든 뒤 바꾸기는 관리자(안내 문구 "관리자에게 요청").
- 고르기 상자는 `ApiScopePicker`(`choices` · `picked` · `onChange` · `disabled?` · `loading?` · `emptyText?` · `style?`) — 관리자 앱 키 범위 창도 같은 것을 쓴다. `choice.note` 가 있으면 이름 뒤 회색 꼬리표("꺼짐" · "권한 밖"). 만든 직후 Swagger 안내(오른쪽 위 Authorize 에 키를 넣어 바로 실행, "Swagger 열기" 링크)를 보여 준다.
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
- `theme.mode` — `"light" | "dark"`
- `theme.radius` — `sm` 4, `md` 6, `lg` 8
- `theme.shadow` — `card`(없음), `popover`
- `theme.layout` — `contentMaxWidth`(none), `sideNavWidth`(232px), `sideNavCollapsedWidth`(64px)
- 토큰 표는 [theme.md](theme.md)

### 6.2. 정적 참조 (특수 케이스만)

모듈 레벨 상수에서 색상이 필요하고 다크모드 반영이 불필요한 경우에만 `theme`(= `lightTheme` alias)를 정적 import할 수 있다. 일반 UI 코드는 `useThemeStore().theme`을 사용한다.

```tsx
import { lightTheme, darkTheme, theme } from "@common";
```

자세한 다크모드 상태 관리는 [stores.md](stores.md)의 themeStore 섹션 참조.

---

## 7. LoginForm / SignupForm

각각 `LoginPage`, `SignupPage` 내부에서 사용하는 폼 컴포넌트. 직접 사용할 일은 거의 없다.

두 화면은 `AuthShell`(내부 전용) 틀을 쓴다 — 왼쪽 앱 메뉴와 같은 남색 판(iRMS · ISARC Resource Management System · 소개 한 줄 · 앱 아이콘과 이름 9개), 오른쪽 입력. 화면 너비 960px 아래에서는 왼쪽 판을 숨긴다. 오류는 입력 위 빨간 상자(`AuthError`), 회원가입 역할은 두 칸 단추(멤버 · 게스트), 게스트면 소속 팀이 꺼진다. 소개 문구는 이름 풀이와 앱 이름만 쓰고 특정 팀 · 대상으로 좁히지 않는다. 앱이 늘면 `AuthShell.tsx` 의 `AUTH_APPS` 에 더한다.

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

---

## 8. 표 화면 부품

표 화면은 `PagedTable` 하나로 조립한다 — 앱마다 복사해 두던 `PagedTable` · `ConfirmModal` · `StatusBadge` · `Chips` 는 common 것을 쓴다. 배치는 [layout.md](layout.md) "표 화면 배치".

### 8.1. PagedTable

표 카드 = `toolbar`(검색 줄 · 거르기 띠) + 오류 띠 + `BaseTable` + 빈 목록 + `Pagination`. `usePagedNav` 결과를 그대로 받는다. 한 번에 다 오는 작은 목록은 `staticNav(items, loading)`.

| prop | 설명 |
| --- | --- |
| `nav` | `usePagedNav` 결과(또는 `staticNav`) |
| `columns` · `rowKey` · `onRowClick` · `isSelected` | 표 (`isSelected` 줄은 연한 파랑으로 남는다 — 상세가 열린 줄) |
| `toolbar` | 표 위 카드 안 — `<SearchBar inCard …>`, `<TagRow …>` |
| `empty` · `emptyHint` | 빈 목록 첫 줄 · 다음에 할 일 (예: "조건을 줄이거나 초기화를 누르세요") |
| `error` · `onRetry` | 조회 실패 — 표 위 빨간 띠 + 다시 시도. 있으면 빈 목록 문구는 숨는다 |
| `summary` · `footerExtra` | 쪽 넘김 왼쪽 총 건수 자리 · 오른쪽 끝 |
| `dense` | 칸 좌우 여백 16 → 10 (칸이 아주 많은 표) |
| `guide` | 사용 안내 대상 |

### 8.2. BaseTable 칸 (`TableColumn`)

`key` · `label` · `render` · `cellStyle` 에 더해:

- `width` — 짧은 값 칸(형식 · 크기 · 날짜 · 상태 · 사람)은 px 로 고정하고 긴 글 칸(제목 · 이름)은 비운다. 하나라도 주면 `table-layout: fixed` + 넘치면 … — 넓은 화면에서 남는 폭은 비운 칸이 가져간다
- `align: "right"` — 숫자 · 크기 (자릿수 맞춤). 그 외는 왼쪽 정렬(가운데 정렬 쓰지 않음)
- `muted` — 보조 값 칸(올린 사람 · 날짜) 글자를 한 단계 흐리게
- 눌러 여는 제목은 `<span className="irms-title-link">` — 줄 올림 때 파란 밑줄

머리 36px(`TABLE_THEAD_H`) · 줄 40px(`TABLE_ROW_H`).

### 8.3. SearchBar

`[조건들] [검색] [초기화] ······ [actions]` 한 줄 56px. 표 카드 안에 넣을 땐 `inCard`(아래 선만). 주 동작(올리기 · 등록)은 `actions`.

```tsx
<SearchBar inCard guide="docs-search" onSearch={search} onReset={reset} actions={<Button icon="plus">문서 올리기</Button>}>
  <SearchInput placeholder="제목 · 파일 이름" value={q} onChange={…} style={{ width: 280 }} />
  <SearchSelect value={fmt} onChange={…}>…</SearchSelect>
</SearchBar>
```

### 8.4. TagRow

표 카드 안 거르기 띠 — 태그(여러 개 고르기)를 한 줄 40px 에 놓고 넘치면 "+N개 더" 로 펼친다. 고른 태그는 연한 파랑 + ✓, 끝에 [태그 풀기]. 태그는 회색 한 가지(이름마다 색을 칠하지 않는다).

```tsx
<TagRow tags={[{ name: "설계", count: 2 }]} selected={tags} onToggle={toggle} onClear={() => setTags([])} guide="docs-tags" />
```

### 8.5. ConfirmModal

확인 · 취소 창. 처음 포커스는 [취소]. `onConfirm` 이 실패(throw)하면 오류를 **창 안에** 빨간 상자로 보여 주고 닫지 않는다. 처리 중엔 확인 단추가 `busyLabel` + 회전.

| prop | 설명 |
| --- | --- |
| `isOpen` · `title` · `children` · `onClose` | |
| `onConfirm` | `() => Promise<void>` — 끝나면 창이 닫힌다 |
| `confirmLabel` · `busyLabel` | 단추 글자 (예: "삭제" · "삭제하는 중…") |
| `danger` | 되돌릴 수 없는 동작 — 빨간 단추 |
| `confirmDisabled` | 사전 확인 중 · 통과 못 함 |
| `formatError` | 실패 문구 (기본 `defaultErrorText`: BE `detail` 그대로). 앱 `utils/error.ts` `errorMessage` 를 넘겨도 된다 |

### 8.6. StatusBadge · Chip · Chips

- `StatusBadge` — 상태 배지(연한 바탕 + 점 + 글자). `meta={{ label, tone }}` 또는 `tone="success">정상</StatusBadge>`. tone: info · success · warning · danger · muted. **색은 상태에만**
- `Chip` — 회색 꼬리표(태그 · 형식 · 분류)
- `Chips` — 누르는 칩 묶음. `value`(하나) 또는 `values`(여러 개), `count` 는 흐린 숫자. 고른 칩은 연한 파랑 + ✓

### 8.7. ErrorBanner · Icon

- `ErrorBanner` — 빨간 띠 + 다시 시도(`onRetry`). 표 카드 안(기본) · 따로(`inCard={false}`)
- `Icon` — 공통 선 아이콘(`book` · `doc` · `tag` · `chart` · `search` · `plus` · `x` · `alert` · `check` · `left` · `right` · `help` · `bell` · `grid` …). 앱 고유 아이콘은 각 앱이 그린다
