import type { ReactNode } from "react";
import { useThemeStore } from "../stores/themeStore";
import { Icon } from "./Icon";

export interface ChipOption<V> {
  value: V;
  label: ReactNode;
  /** 오른쪽 흐린 숫자 (건수) */
  count?: number;
}

/**
 * 누르는 칩 묶음 — 한 개 고르기(`value`) 또는 여러 개 고르기(`values`).
 * 고른 칩은 연한 파랑 + ✓, 나머지는 흰 바탕 회색 테두리.
 */
export function Chips<V extends string | number | undefined>({
  options,
  value,
  values,
  onChange,
  ariaLabel,
  size = "md",
}: {
  options: ChipOption<V>[];
  value?: V;
  values?: V[];
  onChange: (v: V) => void;
  ariaLabel: string;
  size?: "md" | "sm";
}) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  return (
    <div role="group" aria-label={ariaLabel} style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
      {options.map((o) => {
        const on = values ? values.includes(o.value) : o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={on}
            className="irms-chip"
            onClick={() => onChange(o.value)}
            style={{
              height: size === "sm" ? "24px" : "28px",
              padding: size === "sm" ? "0 8px" : "0 12px",
              borderRadius: "999px",
              border: `1px solid ${on ? c.primarySoftBorder : c.border}`,
              background: on ? c.primarySoft : c.surface,
              color: on ? c.primarySoftText : c.textSecondary,
              fontWeight: on ? 600 : 400,
              fontSize: size === "sm" ? theme.fontSize.sm : theme.fontSize.base,
              fontFamily: theme.fontFamily,
              cursor: "pointer",
              whiteSpace: "nowrap",
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            {on && <Icon name="check" size={12} stroke={2.5} />}
            {o.label}
            {o.count !== undefined && <span style={{ color: on ? "inherit" : c.textMuted, fontWeight: 400 }}>{o.count.toLocaleString()}</span>}
          </button>
        );
      })}
    </div>
  );
}
