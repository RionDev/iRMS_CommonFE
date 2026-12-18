import type { SelectHTMLAttributes } from "react";
import { useThemeStore } from "../stores/themeStore";

type SearchSelectProps = SelectHTMLAttributes<HTMLSelectElement>;

export function SearchSelect({ style, children, ...props }: SearchSelectProps) {
  const { theme } = useThemeStore();
  return (
    <select
      style={{
        height: "32px",
        padding: "0 12px",
        borderRadius: theme.radius.md,
        border: `1px solid ${theme.colors.borderStrong}`,
        fontFamily: theme.fontFamily,
        fontSize: theme.fontSize.base,
        color: theme.colors.text,
        backgroundColor: theme.colors.surface,
        minWidth: "120px",
        boxSizing: "border-box",
        paddingRight: "28px",
        ...style,
      }}
      {...props}
    >
      {children}
    </select>
  );
}
