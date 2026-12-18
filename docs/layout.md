# 레이아웃 영역 및 중앙 메시지 정책

모든 앱은 `AppLayout` 으로 감싸지며 다음 4개 영역으로 구성된다. 창 높이에 딱 맞고(페이지 전체 스크롤 없음), 넘치는 본문은 앱 영역 안에서 스크롤된다.

## 영역 정의

```text
┌──────────┬──────────────────────────────────────────────┐
│ [앱]iRMS │ [화면 아이콘] 묶음 › 제목          ? ⋮ 🔔 ☾ 나 │ Header 64
│  앱 이름 │             설명 한 줄                        │
│ ──────── ├──────────────────────────────────────────────┤
│  메뉴    │  Main (= "앱 영역") flex: 1 · padding 24      │
│  묶음    │  ┌ 표 카드 ───────────────────────────────┐   │
│   항목   │  │ 검색 줄 56                             │   │
│          │  │ 거르기 띠 40 (있을 때)                 │   │
│          │  │ 표 머리 36 / 줄 40 × n                 │   │
│ 로그아웃 │  │ 총 N건        ‹ 3 / 25 ›               │48 │
│          │  └────────────────────────────────────────┘   │
│ 232 / 64 ├──────────────────────────────────────────────┤
│          │ iRMS · ISARC …            Engine Team v1.0.0 │ Footer 40
└──────────┴──────────────────────────────────────────────┘
```

| 영역 | 구현 요소 | 비고 |
| --- | --- | --- |
| Side Nav | `AppLayout` 내부 sidebar | 폭 232px, 접으면 64px(아이콘만, 이름은 툴팁). 맨 위 앱 아이콘 + "iRMS" + 앱 이름(누르면 포털), 접기 단추. 맨 아래 로그아웃 |
| Header | `AppLayout` 내부 `<header>` | 64px `LAYOUT.HEADER_H`. 흰 바탕. 화면 아이콘 타일 + 제목(`h1`, 메뉴 묶음이면 `묶음 › 제목`) + 설명 한 줄(`description`) |
| **앱 영역** | `AppLayout` 내부 `<main>` | **가변 영역**. padding 24, 넘치면 이 안에서 스크롤. 폭 제한 없음(`contentMaxWidth` 기본 none) |
| Footer | `AppLayout` 내부 `<footer>` | 40px `LAYOUT.FOOTER_H` |

"앱 영역" = `<main>` — 사이드 네비 / 헤더 / 푸터를 제외한 영역이며, 이 프로젝트 공통 용어로 쓴다.

## 표 화면 배치

- 표 화면은 **표 카드 하나**에 위에서부터 검색 줄(`SearchBar inCard`) · 거르기 띠(`TagRow` 등) · 표 · 쪽 넘김을 담는다(`PagedTable` 의 `toolbar`). 검색 줄을 카드 밖에 따로 띄우지 않는다
- 주 동작(문서 올리기 · 등록)은 검색 줄 오른쪽 끝(`SearchBar actions`)
- 한 쪽 줄 수는 화면 높이로 정한다 — `useFixedPageSize({ overhead, rowHeight: TABLE_ROW_H })`. overhead 는 `LAYOUT` 상수로 더한다:

```ts
const OVERHEAD =
  LAYOUT.HEADER_H + LAYOUT.FOOTER_H + LAYOUT.MAIN_PAD_Y + LAYOUT.TABLE_BLOCK_BORDER_Y +
  LAYOUT.SEARCHBAR_H + LAYOUT.FILTER_ROW_H /* 거르기 띠가 있으면 */ + TABLE_THEAD_H + LAYOUT.PAGINATION_H;
```

- 쪽당 건수를 고르는 상자는 두지 않는다
- 목록 | 상세 두 칸 화면(도구 배포 등)도 같은 틀 — 상세 칸은 오른쪽 고정 폭, 목록이 남는 폭을 쓴다

## 중앙 메시지 정책

짧은 안내 텍스트(로딩 / 빈 상태 / 준비중 등)는 **중앙 정렬**이 기본이다. 어느 영역의 중앙인지는 메시지의 성격에 따라 고른다.

### 1. 테이블 중앙 — `<TableEmptyState>`

**테이블과 직접 연관된 메시지**는 `TableBlock` 바디(thead 와 pagination 사이) 정중앙에 표시한다. `PagedTable` 은 `empty`(첫 줄) · `emptyHint`(다음에 할 일)로 그린다.

- 불러오는 중… / 문서가 없습니다 + "첫 문서를 올려 보세요" / 조건에 맞는 문서가 없습니다 + "조건을 줄이거나 초기화를 누르세요"
- 조회 **실패**는 빈 목록 문구로 쓰지 않는다 — 표 위 `ErrorBanner`(무엇이 실패했는지 + 다시 시도)

```tsx
<PagedTable
  nav={nav}
  columns={columns}
  rowKey={(d) => d.idx}
  toolbar={<SearchBar inCard onSearch={search} onReset={reset} actions={<Button>문서 올리기</Button>}>…</SearchBar>}
  empty="조건에 맞는 문서가 없습니다"
  emptyHint="조건을 줄이거나 초기화를 누르세요"
  error={nav.error && `목록을 불러오지 못했습니다 — ${nav.error}`}
  onRetry={nav.refresh}
/>
```

### 2. 앱 영역 중앙 — `<AppCenterMessage>`

**페이지 전체가 placeholder** 이거나 콘텐츠가 아예 없을 때는 앱 영역 전체 중앙에 메시지를 표시한다.

- 아직 서비스 하지 않습니다 / 준비 중인 화면입니다 / 권한이 없습니다

```tsx
<AppLayout appName="통계" sidebarItems={[]}>
  <AppCenterMessage>아직 서비스 하지 않습니다.</AppCenterMessage>
</AppLayout>
```

### 판단 기준

- 화면에 테이블이 존재하고 그 테이블의 상태(데이터 없음 / 로딩)에 대한 메시지 → **`TableEmptyState`**
- 페이지 전체가 비어 있거나 아직 구현되지 않은 placeholder → **`AppCenterMessage`**
- 테이블 바깥(예: 페이지 우측 대시보드 카드 안) 의 빈 상태 → 일반적으로 `<div>` 로 직접 구현. 필요해지면 별도 컴포넌트 도입.
