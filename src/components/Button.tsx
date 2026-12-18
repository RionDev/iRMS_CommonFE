import { forwardRef, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from "react";
import { useThemeStore } from "../stores/themeStore";
import { Icon } from "./Icon";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary 주 동작(화면에 하나) · secondary 보조 · ghost 글자만(초기화 · 닫기) · danger 삭제 확정 */
  variant?: ButtonVariant;
  /** md 32px(기본) · sm 28px(표 · 띠 안) */
  size?: "md" | "sm";
  /** 처리 중 — 누를 수 없고 회전 표시. busyLabel 이 있으면 글자를 바꾼다 */
  busy?: boolean;
  busyLabel?: ReactNode;
  /** 글자 앞 아이콘 (공통 Icon 이름) */
  icon?: string;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", busy = false, busyLabel, icon, children, style, className, disabled, ...props },
  ref,
) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  const looks: Record<ButtonVariant, CSSProperties> = {
    primary: { background: c.primary, color: c.primaryText, borderColor: c.primary, fontWeight: 600 },
    secondary: { background: c.surface, color: c.text, borderColor: c.borderStrong },
    ghost: { background: "transparent", color: c.textSecondary, borderColor: "transparent", padding: "0 8px" },
    danger: { background: c.danger, color: "#ffffff", borderColor: c.danger, fontWeight: 600 },
  };
  const off = disabled && !busy;
  return (
    <button
      ref={ref}
      {...props}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={[`irms-btn-${variant}`, className].filter(Boolean).join(" ")}
      style={{
        height: size === "sm" ? 28 : 32,
        padding: size === "sm" ? "0 12px" : "0 16px",
        border: "1px solid transparent",
        borderRadius: theme.radius.md,
        fontSize: size === "sm" ? theme.fontSize.sm : theme.fontSize.base,
        fontFamily: theme.fontFamily,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        whiteSpace: "nowrap",
        boxSizing: "border-box",
        cursor: off ? "not-allowed" : busy ? "progress" : "pointer",
        transition: "background-color .12s, border-color .12s",
        ...looks[variant],
        ...(off ? { background: c.tableHead, color: c.textMuted, borderColor: c.border } : {}),
        ...style,
      }}
    >
      {busy ? <Icon name="spin" size={14} stroke={2} /> : icon ? <Icon name={icon} size={14} stroke={2} /> : null}
      {busy && busyLabel !== undefined ? busyLabel : children}
    </button>
  );
});
