import { useLayoutEffect, useRef, useState } from "react";
import { LAYOUT } from "../hooks/useFixedPageSize";
import { useThemeStore } from "../stores/themeStore";
import { Button } from "./Button";
import { Icon } from "./Icon";

export interface TagCount {
  name: string;
  count?: number;
}

/**
 * 표 카드 안 거르기 띠 — 태그(여러 개 고르기)를 한 줄(`LAYOUT.FILTER_ROW_H`)에 놓고,
 * 넘치면 "+N개 더" 로 펼친다. 고른 태그는 연한 파랑 + ✓, 오른쪽 끝 [태그 풀기].
 * 펼친 동안은 줄이 늘어나므로 표가 한 쪽 줄 수를 다시 계산하지 않아도 되게 스크롤로 받는다.
 */
export function TagRow({
  tags,
  selected,
  onToggle,
  onClear,
  label = "태그",
  guide,
}: {
  tags: TagCount[];
  selected: string[];
  onToggle: (name: string) => void;
  onClear: () => void;
  label?: string;
  guide?: string;
}) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  const box = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(tags.length);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      if (open) return setFit(tags.length);
      const chips = Array.from(el.querySelectorAll<HTMLElement>("[data-tag-chip]"));
      const limit = el.clientWidth - 200; // 끝의 "+N개 더" · "태그 풀기" 자리
      let n = 0;
      for (const ch of chips) {
        if (ch.offsetLeft + ch.offsetWidth > limit) break;
        n++;
      }
      setFit(n);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [tags, open]);

  if (tags.length === 0) return null;
  const hidden = tags.length - fit;

  return (
    <div
      ref={box}
      role="group"
      aria-label={`${label}로 거르기`}
      data-guide={guide}
      style={{
        flex: open ? "0 0 auto" : `0 0 ${LAYOUT.FILTER_ROW_H}px`,
        minHeight: `${LAYOUT.FILTER_ROW_H}px`,
        maxHeight: open ? "160px" : undefined,
        overflowY: open ? "auto" : "hidden",
        display: "flex",
        flexWrap: open ? "wrap" : "nowrap",
        alignItems: "center",
        gap: "8px",
        padding: open ? "8px 16px" : "0 16px",
        boxSizing: "border-box",
        borderBottom: `1px solid ${c.border}`,
        position: "relative",
      }}
    >
      <span style={{ fontSize: theme.fontSize.sm, color: c.textMuted, marginRight: "4px", whiteSpace: "nowrap" }}>{label}</span>
      {tags.map((t, i) => {
        const on = selected.includes(t.name);
        const shown = i < fit;
        return (
          <button
            key={t.name}
            data-tag-chip
            type="button"
            className="irms-chip"
            aria-pressed={on}
            tabIndex={shown ? undefined : -1}
            aria-hidden={shown ? undefined : true}
            onClick={() => onToggle(t.name)}
            style={{
              visibility: shown ? "visible" : "hidden",
              position: shown ? "static" : "absolute",
              height: "24px",
              padding: "0 8px",
              border: `1px solid ${on ? c.primarySoftBorder : c.border}`,
              borderRadius: theme.radius.sm,
              background: on ? c.primarySoft : c.surface,
              color: on ? c.primarySoftText : c.textSecondary,
              fontWeight: on ? 600 : 400,
              fontSize: theme.fontSize.sm,
              fontFamily: theme.fontFamily,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            {on && <Icon name="check" size={12} stroke={2.5} />}
            {t.name}
            {t.count !== undefined && <span style={{ color: on ? "inherit" : c.textMuted }}>{t.count}</span>}
          </button>
        );
      })}
      {(hidden > 0 || open) && (
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(!open)} aria-expanded={open} style={{ height: "24px", color: c.primarySoftText }}>
          {open ? "접기" : `+${hidden}개 더`}
        </Button>
      )}
      <span style={{ flex: 1 }} />
      {selected.length > 0 && (
        <Button type="button" variant="ghost" size="sm" onClick={onClear} style={{ height: "24px" }}>
          {label} 풀기
        </Button>
      )}
    </div>
  );
}
