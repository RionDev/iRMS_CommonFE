import type { InputHTMLAttributes } from "react";
import { useThemeStore } from "../stores/themeStore";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  /** 문구 없이 테두리만 빨갛게 (오류 문구를 다른 곳에 보일 때) */
  invalid?: boolean;
  /** 칸 아래 회색 안내 한 줄 */
  hint?: string;
}

export function Input({ label, error, invalid, hint, style, ...props }: InputProps) {
  const { theme } = useThemeStore();
  const disabled = props.disabled;
  return (
    <div style={{ marginBottom: "12px" }}>
      {label && (
        <label
          style={{
            display: "block",
            marginBottom: "4px",
            fontSize: theme.fontSize.sm,
            fontWeight: 600,
            color: disabled ? theme.colors.textMuted : theme.colors.textSecondary,
          }}
        >
          {label}
        </label>
      )}
      <input
        style={{
          width: "100%",
          height: "36px",
          padding: "0 12px",
          border: `1px solid ${error || invalid ? theme.colors.danger : theme.colors.borderStrong}`,
          borderRadius: theme.radius.md,
          fontSize: theme.fontSize.base,
          fontFamily: theme.fontFamily,
          boxSizing: "border-box",
          backgroundColor: disabled
            ? theme.colors.surfaceMuted
            : theme.colors.surface,
          color: disabled ? theme.colors.textMuted : theme.colors.text,
          cursor: disabled ? "not-allowed" : undefined,
          ...style,
        }}
        aria-invalid={error || invalid ? true : undefined}
        {...props}
      />
      {hint && !error && (
        <span style={{ display: "block", marginTop: "4px", color: theme.colors.textMuted, fontSize: theme.fontSize.sm }}>{hint}</span>
      )}
      {error && (
        <span role="alert" style={{ color: theme.colors.danger, fontSize: theme.fontSize.sm }}>
          {error}
        </span>
      )}
    </div>
  );
}
