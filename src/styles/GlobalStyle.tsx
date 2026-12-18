import { useThemeStore } from "../stores/themeStore";

/**
 * 인라인 style 로 못 하는 것만 모은 전역 CSS — 글꼴 · 포커스 고리 · 올림(hover) · 회전.
 * AppLayout · 로그인 화면이 한 번 그린다. 클래스는 `irms-` 로 시작한다.
 */
export function GlobalStyle() {
  const { theme } = useThemeStore();
  const c = theme.colors;
  return (
    <style>{`
      body{margin:0;background:${c.pageBackground};color:${c.text};font-family:${theme.fontFamily};font-size:${theme.fontSize.base};line-height:1.6;word-break:keep-all;-webkit-font-smoothing:antialiased}
      button,input,select,textarea{font-family:inherit}
      :focus-visible{outline:2px solid ${c.focusRing};outline-offset:1px}
      ::placeholder{color:${c.textMuted}}
      .irms-nav:not([aria-current=page]):hover{background:${c.sidebarHover};color:#fff}
      .irms-icon-btn:hover,.irms-icon-btn[aria-expanded=true]{background:${c.surfaceMuted}}
      .irms-btn-ghost:not(:disabled):hover{background:${c.surfaceMuted}}
      .irms-btn-secondary:not(:disabled):hover{background:${c.tableHead};border-color:${c.textMuted}}
      .irms-btn-primary:not(:disabled):hover{background:${c.primaryHover}}
      .irms-btn-danger:not(:disabled):hover{filter:brightness(0.92)}
      .irms-chip:not([aria-pressed=true]):hover{border-color:${c.borderStrong};color:${c.text}}
      .irms-row-click{cursor:pointer}
      .irms-row:hover>td,.irms-row:hover>th,.irms-row[aria-selected=true]>td,.irms-row[aria-selected=true]>th{background:${c.primarySoft}}
      .irms-row:hover .irms-title-link,.irms-row[aria-selected=true] .irms-title-link{color:${c.primarySoftText};text-decoration:underline}
      .irms-title-link{color:inherit;text-decoration:none}
      .irms-menu-item:hover{background:${c.surfaceMuted}}
      .irms-auth-link{color:${c.primarySoftText};text-decoration:none;font-weight:600}
      .irms-auth-link:hover{text-decoration:underline}
      .irms-auth-sub{background:none;border:0;padding:0;cursor:pointer;font-size:inherit;color:${c.textSecondary};text-decoration:underline}
      .irms-auth-app{background:rgba(255,255,255,.04)}
      @media (max-width:959px){.irms-auth-side{display:none!important}}
      .irms-spin{animation:irms-spin .9s linear infinite}
      @keyframes irms-spin{to{transform:rotate(360deg)}}
      @media (prefers-reduced-motion:reduce){.irms-spin{animation:none}*{transition:none!important}}
    `}</style>
  );
}
