// 글꼴 파일을 함께 싣는다 (폐쇄망 — 외부 CDN 없음). 앱이 @common 을 쓰면 같이 들어간다.
import "./fonts/noto-sans-kr/index.css";

export interface ThemeColors {
  pageBackground: string;
  surface: string;
  /** 보조 면 — 아이콘 버튼 올림, 칩 바탕, 회색 배지 */
  surfaceMuted: string;
  /** 표 머리 · 창 아래 버튼 줄 바탕 */
  tableHead: string;
  /** 머리 띠 바탕 */
  headerBackground: string;
  primary: string;
  primaryHover: string;
  primaryText: string;
  /** 선택 · 올림 표시 바탕 (행, 고른 칩, 현재 쪽) */
  primarySoft: string;
  primarySoftText: string;
  primarySoftBorder: string;
  /** 키보드 포커스 고리 */
  focusRing: string;
  text: string;
  /** 본문 보조 글자 (설명, 표 머리, 버튼 글자) */
  textSecondary: string;
  /** 흐린 글자 (빈 값, 개수, 자리 표시) — 흰 바탕 대비 4.5:1 이상 */
  textMuted: string;
  border: string;
  borderStrong: string;
  /** 표 행 사이 가는 선 */
  borderSubtle: string;
  danger: string;
  dangerSoft: string;
  dangerSoftText: string;
  dangerSoftBorder: string;
  success: string;
  successSoft: string;
  successSoftText: string;
  warning: string;
  warningSoft: string;
  warningSoftText: string;
  overlay: string;
  sidebarBackground: string;
  sidebarText: string;
  sidebarTextMuted: string;
  sidebarActive: string;
  sidebarActiveText: string;
  sidebarActiveIcon: string;
  sidebarHover: string;
  sidebarBorder: string;
  /** 메뉴 맨 위 앱 아이콘 타일 */
  appIconBackground: string;
  appIconText: string;
}

export interface Theme {
  mode: "light" | "dark";
  fontFamily: string;
  fontSize: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    xxl: string;
  };
  radius: { sm: string; md: string; lg: string };
  shadow: { card: string; popover: string };
  layout: { contentMaxWidth: string; sideNavWidth: string; sideNavCollapsedWidth: string };
  colors: ThemeColors;
}

const base = {
  fontFamily:
    "'Noto Sans KR Variable', 'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
  fontSize: {
    xs: "11px",   // 바닥글, 미세 라벨
    sm: "12px",   // 설명 한 줄, 표 머리, 배지, 오류 문구
    base: "13px", // 본문 · 버튼 · 입력 · 표 칸
    lg: "14px",   // 창 · 카드 소제목
    xl: "16px",   // 머리 띠 제목, 창 제목
    xxl: "18px",  // 큰 숫자 · 드물게 쓰는 큰 제목
  },
  radius: { sm: "4px", md: "6px", lg: "8px" },
  shadow: {
    card: "none",
    popover: "0 8px 24px rgba(15,23,42,0.16)",
  },
  // 넓은 화면에서도 본문은 꽉 채운다 (2026-12 개편 — 짧은 칸은 폭 고정, 남는 폭은 긴 칸이 가져간다)
  layout: { contentMaxWidth: "none", sideNavWidth: "232px", sideNavCollapsedWidth: "64px" },
};

const sidebar = {
  sidebarBackground: "#0f172a",            // slate-900
  sidebarText: "#cbd5e1",                  // slate-300
  sidebarTextMuted: "#94a3b8",             // slate-400
  sidebarActive: "rgba(59,130,246,0.18)",  // blue-500 18%
  sidebarActiveText: "#ffffff",
  sidebarActiveIcon: "#93c5fd",            // blue-300
  sidebarHover: "rgba(255,255,255,0.05)",
  sidebarBorder: "#1e293b",                // slate-800
  appIconBackground: "#1e3a8a",            // blue-900
  appIconText: "#bfdbfe",                  // blue-200
};

// Tailwind slate + blue. 값 표: common/docs/theme.md
export const lightTheme: Theme = {
  ...base,
  mode: "light",
  colors: {
    pageBackground: "#f8fafc",   // slate-50
    surface: "#ffffff",
    surfaceMuted: "#f1f5f9",     // slate-100
    tableHead: "#f8fafc",        // slate-50
    headerBackground: "#ffffff",
    primary: "#2563eb",          // blue-600
    primaryHover: "#1d4ed8",     // blue-700
    primaryText: "#ffffff",
    primarySoft: "#eff6ff",      // blue-50
    primarySoftText: "#1d4ed8",  // blue-700
    primarySoftBorder: "#bfdbfe",// blue-200
    focusRing: "#3b82f6",        // blue-500
    text: "#0f172a",             // slate-900
    textSecondary: "#475569",    // slate-600
    textMuted: "#64748b",        // slate-500
    border: "#e2e8f0",           // slate-200
    borderStrong: "#cbd5e1",     // slate-300
    borderSubtle: "#f1f5f9",     // slate-100
    danger: "#dc2626",           // red-600
    dangerSoft: "#fef2f2",
    dangerSoftText: "#b91c1c",
    dangerSoftBorder: "#fecaca",
    success: "#059669",          // emerald-600
    successSoft: "#ecfdf5",
    successSoftText: "#047857",
    warning: "#d97706",          // amber-600
    warningSoft: "#fffbeb",
    warningSoftText: "#92400e",
    overlay: "rgba(15,23,42,0.5)",
    ...sidebar,
  },
};

// 다크 — 3 레이어: 메뉴 slate-950 / 바탕 slate-900 / 카드 slate-800
export const darkTheme: Theme = {
  ...base,
  mode: "dark",
  colors: {
    pageBackground: "#0f172a",
    surface: "#1e293b",
    surfaceMuted: "#334155",
    tableHead: "#1b2535",
    headerBackground: "#1e293b",
    primary: "#2563eb",
    primaryHover: "#3b82f6",
    primaryText: "#ffffff",
    primarySoft: "#172554",      // blue-950
    primarySoftText: "#93c5fd",  // blue-300
    primarySoftBorder: "#1e40af",
    focusRing: "#60a5fa",
    text: "#f8fafc",
    textSecondary: "#cbd5e1",
    textMuted: "#94a3b8",
    border: "#334155",
    borderStrong: "#475569",
    borderSubtle: "#2b3748",
    danger: "#dc2626",
    dangerSoft: "#3b1212",
    dangerSoftText: "#fca5a5",
    dangerSoftBorder: "#7f1d1d",
    success: "#10b981",
    successSoft: "#052e24",
    successSoftText: "#6ee7b7",
    warning: "#f59e0b",
    warningSoft: "#3a2a06",
    warningSoftText: "#fcd34d",
    overlay: "rgba(2,6,23,0.7)",
    ...sidebar,
    sidebarBackground: "#020617",  // slate-950
    sidebarBorder: "#0f172a",
  },
};

/** @deprecated useThemeStore().theme 사용 권장 */
export const theme = lightTheme;
