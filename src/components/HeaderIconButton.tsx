import { forwardRef, type ReactNode } from "react";
import { useThemeStore } from "../stores/themeStore";

/** 머리 띠 오른쪽 아이콘 버튼 (사용 안내 · 앱 목록 · 알림 · 화면 밝기). 이름은 title 툴팁 + aria-label. */
export const HeaderIconButton = forwardRef<
  HTMLButtonElement,
  { onClick: () => void; tooltip: string; children: ReactNode; expanded?: boolean; dot?: boolean }
>(function HeaderIconButton({ onClick, tooltip, children, expanded, dot }, ref) {
  const { theme } = useThemeStore();
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={tooltip}
      title={tooltip}
      aria-expanded={expanded}
      className="irms-icon-btn"
      style={{
        position: "relative",
        width: 36,
        height: 36,
        border: "none",
        background: "none",
        borderRadius: theme.radius.md,
        color: theme.colors.textSecondary,
        display: "grid",
        placeItems: "center",
        cursor: "pointer",
        padding: 0,
      }}
    >
      {children}
      {dot && (
        <i
          aria-hidden
          style={{
            position: "absolute",
            top: 8,
            right: 9,
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: theme.colors.danger,
            boxShadow: `0 0 0 2px ${theme.colors.headerBackground}`,
          }}
        />
      )}
    </button>
  );
});
