# 테마 팔레트 / 디자인 가이드

iRMS FE 전 앱이 공유하는 색 · 글꼴 · 모양 규칙. 새 UI 를 만들거나 고칠 때 이 문서의 토큰을 쓴다. (2026-12 공통 UI 개편 — 목업 "iRMS 공통 컴포넌트 목업" v5, 껍데기 "iRMS 공통 UI 껍데기")

- **소스 오브 트루스**: `common/src/styles/theme.ts` (라이트/다크 테마 객체)
- **구독 방식**: 컴포넌트는 `useThemeStore().theme` 로 테마 구독 (다크모드 전환 자동 반영)
- **금지**: 앱 코드에 hex 색상 리터럴 직접 작성 금지 — `theme.colors.*` 토큰 사용

## 전반 원칙

- 톤: 차분한 업무 화면 — slate 중립 + blue 하나. 색은 **상태와 주 동작에만** 쓴다
- 메뉴(사이드바)는 어두운 네이비, 본문은 밝게. 머리 띠는 흰 바탕(파란 띠 아님)
- 선택 · 올림(hover) · 현재 쪽 표시는 **연한 파랑 한 가지**(`primarySoft` + `primarySoftText`)
- 태그 · 형식 · 분류는 회색(`Chip`). 색 칩은 상태 배지(`StatusBadge`)뿐
- 그림자는 띄운 것(팝오버 · 모달 · 드로어)에만. 카드는 테두리 1px 로 나눈다
- 넓은 화면(FHD · QHD)에서도 본문은 꽉 채운다. 짧은 칸은 폭을 고정하고 남는 폭은 긴 글 칸(제목 · 이름)이 가져간다. 화면 확대(zoom) · 목록 옆 미리보기는 쓰지 않는다

## 글꼴

- **Noto Sans KR 가변 글꼴**(`'Noto Sans KR Variable'`)을 common 에 파일로 싣는다 — `src/styles/fonts/noto-sans-kr/` (OFL-1.1, 폐쇄망이라 CDN 없음). `theme.ts` 가 CSS 를 import 하므로 앱은 따로 할 일이 없다. 브라우저는 화면에 나온 글자 묶음(unicode-range)만 받는다
- 크기 `theme.fontSize`: xs 11 · sm 12(설명 · 표 머리 · 배지) · base 13(본문 · 버튼 · 표) · lg 14(소제목) · xl 16(머리 띠 · 창 제목) · xxl 18(드문 큰 제목)
- 굵기: 본문 400, 강조 · 제목 600. 700 이상은 쓰지 않는다
- 숫자 칸은 `fontVariantNumeric: "tabular-nums"` + 오른쪽 정렬

## 모양

- 모서리 `theme.radius`: sm 4(칩) · md 6(버튼 · 입력) · lg 8(카드 · 팝오버). 모달 12
- 높이: 버튼 32(sm 28) · 입력 32(폼 36) · 표 머리 36 · 표 줄 40 · 검색 줄 56 · 거르기 띠 40 · 쪽 넘김 48 · 머리 띠 64 · 바닥글 40 (`LAYOUT` 상수, `layout.md`)
- 그림자 `theme.shadow`: card 없음 · popover `0 8px 24px rgba(15,23,42,.16)`

## 라이트 색상 토큰

| 역할 | Hex | 토큰 (`theme.colors.*`) |
| --- | --- | --- |
| 앱 바탕 | `#f8fafc` slate-50 | `pageBackground` |
| 카드 · 표 · 입력 바탕 | `#ffffff` | `surface` |
| 보조 면(칩 · 아이콘 버튼 올림) | `#f1f5f9` slate-100 | `surfaceMuted` |
| 표 머리 · 창 아래 줄 | `#f8fafc` slate-50 | `tableHead` |
| 머리 띠 | `#ffffff` | `headerBackground` |
| 본문 글자 | `#0f172a` slate-900 | `text` |
| 보조 글자(설명 · 표 머리 · 버튼) | `#475569` slate-600 | `textSecondary` |
| 흐린 글자(빈 값 · 개수 · 자리 표시) | `#64748b` slate-500 — 흰 바탕 4.7:1 | `textMuted` |
| 테두리 | `#e2e8f0` slate-200 | `border` |
| 입력 테두리 | `#cbd5e1` slate-300 | `borderStrong` |
| 표 줄 사이 | `#f1f5f9` slate-100 | `borderSubtle` |
| 주 동작 | `#2563eb` blue-600 | `primary` |
| 주 동작 올림 | `#1d4ed8` blue-700 | `primaryHover` |
| 주 동작 글자 | `#ffffff` | `primaryText` |
| 선택 · 올림 바탕 | `#eff6ff` blue-50 | `primarySoft` |
| 선택 글자 | `#1d4ed8` blue-700 | `primarySoftText` |
| 선택 테두리 | `#bfdbfe` blue-200 | `primarySoftBorder` |
| 포커스 고리 | `#3b82f6` blue-500 | `focusRing` |
| 위험 / 바탕 / 글자 / 테두리 | `#dc2626` / `#fef2f2` / `#b91c1c` / `#fecaca` | `danger` / `dangerSoft` / `dangerSoftText` / `dangerSoftBorder` |
| 성공 / 바탕 / 글자 | `#059669` / `#ecfdf5` / `#047857` | `success` / `successSoft` / `successSoftText` |
| 주의 / 바탕 / 글자 | `#d97706` / `#fffbeb` / `#92400e` | `warning` / `warningSoft` / `warningSoftText` |
| 덮개 | `rgba(15,23,42,.5)` | `overlay` |

## 메뉴(사이드바) 토큰 — 라이트 · 다크 같음

| 역할 | 값 | 토큰 |
| --- | --- | --- |
| 바탕 | `#0f172a` slate-900 (다크 `#020617` slate-950) | `sidebarBackground` |
| 글자 | `#cbd5e1` slate-300 | `sidebarText` |
| 흐린 글자(묶음 이름 · 접기 단추) | `#94a3b8` slate-400 | `sidebarTextMuted` |
| 현재 메뉴 바탕 | `rgba(59,130,246,.18)` 파랑 18% | `sidebarActive` |
| 현재 메뉴 글자 / 아이콘 | `#ffffff` / `#93c5fd` blue-300 | `sidebarActiveText` / `sidebarActiveIcon` |
| 올림 | `rgba(255,255,255,.05)` | `sidebarHover` |
| 경계 | `#1e293b` | `sidebarBorder` |
| 앱 아이콘 타일 / 아이콘 | `#1e3a8a` blue-900 / `#bfdbfe` blue-200 | `appIconBackground` / `appIconText` |

## 다크 테마

3 레이어: 메뉴 slate-950 < 앱 바탕 slate-900 < 카드 slate-800. 평면 모노톤 · 순수 `#000` 금지.

| 토큰 | Hex | 토큰 | Hex |
| --- | --- | --- | --- |
| `pageBackground` | `#0f172a` | `surface` · `headerBackground` | `#1e293b` |
| `surfaceMuted` | `#334155` | `tableHead` | `#1b2535` |
| `text` | `#f8fafc` | `textSecondary` | `#cbd5e1` |
| `textMuted` | `#94a3b8` | `border` | `#334155` |
| `borderStrong` | `#475569` | `borderSubtle` | `#2b3748` |
| `primary` | `#2563eb` | `primaryHover` | `#3b82f6` (밝아짐) |
| `primarySoft` | `#172554` | `primarySoftText` | `#93c5fd` |
| `primarySoftBorder` | `#1e40af` | `focusRing` | `#60a5fa` |
| `danger` · `dangerSoft` · `dangerSoftText` · `dangerSoftBorder` | `#dc2626` · `#3b1212` · `#fca5a5` · `#7f1d1d` | `success` · `successSoft` · `successSoftText` | `#10b981` · `#052e24` · `#6ee7b7` |
| `warning` · `warningSoft` · `warningSoftText` | `#f59e0b` · `#3a2a06` · `#fcd34d` | `overlay` | `rgba(2,6,23,.7)` |

## 컴포넌트 가이드라인

- **카드 · 표 카드**: `surface` + `1px solid border` + `radius.lg`. 그림자 없음
- **버튼**: `Button` 네 가지 — primary(화면에 하나, 주 동작) · secondary(흰 바탕 회색 테두리) · ghost(글자만: 초기화 · 닫기 · 접기) · danger(지우기 확정). 처리 중은 `busy`
- **입력**: `surface` 바탕, `borderStrong` 테두리, 포커스는 전역 `:focus-visible` 고리(`focusRing` 2px)
- **표**: 머리 `tableHead` + `textSecondary` 12px 600, 줄 사이 `borderSubtle`, 올림 · 선택 `primarySoft`, 왼쪽 정렬(숫자만 오른쪽)
- **현재 메뉴 · 현재 쪽 · 고른 칩**: `primarySoft` 계열 (진한 파랑 채움 금지)
- **상태**: `StatusBadge` tone — info · success · warning · danger · muted
- **오류**: 표 위 빨간 띠 `ErrorBanner`(무엇이 실패했는지 + 다시 시도), 창 안 오류는 창을 닫지 않고 그 자리에

## 금지 사항

- hex/rgb 리터럴을 컴포넌트에 직접 쓰지 않는다(토큰 경유)
- Success/Warning/Danger 색을 상태 말고 다른 데(태그 · 분류 · 꾸밈)에 쓰지 않는다. 태그를 이름마다 다른 색으로 칠하지 않는다
- 사이드바를 밝게 만들지 않는다 · 머리 띠를 진한 색으로 채우지 않는다
- 700 이상 굵기, 대문자 강조 라벨, 장식용 그라디언트
