import type { ChangeEvent, CSSProperties, ReactNode } from "react";
import { useThemeStore } from "../stores/themeStore";
import { LAYOUT } from "../hooks/useFixedPageSize";
import { Icon } from "./Icon";

export interface PaginationProps {
  /** 현재 페이지 번호 (1-base) */
  page: number;
  /** 전체 페이지 수 */
  totalPages: number;
  /** 전체 항목 수 */
  total: number;
  /** total 이 집계 상한으로 잘린 경우 — "총 100,000+건", "1 / 2,000+" 로 표시 */
  totalCapped?: boolean;
  /** 이전 페이지 이동 가능 여부 */
  hasPrev: boolean;
  /** 다음 페이지 이동 가능 여부 */
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  loading?: boolean;
  /** 왼쪽 총 건수 자리를 바꾼다 (예: "세는 중…", "약 10,000+건") */
  summary?: ReactNode;
  /** 오른쪽 끝에 둘 것 (예: CSV 받기) */
  extra?: ReactNode;
  /** @deprecated 쪽당 건수는 화면 높이로 정한다(useFixedPageSize). 주면 오른쪽에 고르기가 생긴다 */
  size?: number;
  sizeOptions?: number[];
  onSizeChange?: (size: number) => void;
}

/**
 * 표 아래 쪽 넘김 줄 — 왼쪽 총 건수, 가운데 `‹ 3 / 25 ›`.
 *
 * cursor 페이지네이션이라 임의 쪽 이동은 없다(이전 · 다음만). `usePagedNav` 반환값과 연결한다.
 * 높이는 `LAYOUT.PAGINATION_H` 고정 — total=0 이어도 자리를 지킨다.
 */
export function Pagination({
  page,
  totalPages,
  total,
  totalCapped = false,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  loading,
  summary,
  extra,
  size,
  sizeOptions,
  onSizeChange,
}: PaginationProps) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  const plus = totalCapped ? "+" : "";
  const showSizeSelector = size !== undefined && sizeOptions && onSizeChange;

  const container: CSSProperties = {
    display: "grid",
    gridTemplateColumns: "1fr auto 1fr",
    alignItems: "center",
    gap: "12px",
    height: `${LAYOUT.PAGINATION_H}px`,
    padding: "0 16px",
    boxSizing: "border-box",
    flexShrink: 0,
    borderTop: `1px solid ${c.border}`,
    fontFamily: theme.fontFamily,
    fontSize: theme.fontSize.base,
    color: c.textSecondary,
  };
  const arrow = (disabled: boolean): CSSProperties => ({
    width: "32px",
    height: "32px",
    border: "none",
    borderRadius: theme.radius.md,
    background: "none",
    color: disabled ? c.borderStrong : c.textSecondary,
    cursor: disabled ? "default" : "pointer",
    display: "grid",
    placeItems: "center",
    padding: 0,
  });

  if (total === 0 && !summary) return <div style={{ ...container, borderTop: "none" }} />;

  const prevDisabled = !hasPrev || !!loading;
  const nextDisabled = !hasNext || !!loading;

  return (
    <div style={container}>
      <span style={{ whiteSpace: "nowrap" }}>
        {summary ?? (
          <>
            총 <b style={{ color: c.text, fontWeight: 600 }}>{total.toLocaleString()}{plus}</b>건
          </>
        )}
      </span>
      <nav aria-label="쪽 이동" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
        <button type="button" aria-label="이전 쪽" title="이전 쪽" onClick={onPrev} disabled={prevDisabled} className="irms-btn-ghost" style={arrow(prevDisabled)}>
          <Icon name="left" />
        </button>
        <span aria-live="polite" style={{ minWidth: "72px", textAlign: "center", fontVariantNumeric: "tabular-nums" }}>
          <b style={{ color: c.text, fontWeight: 600 }}>{page}</b>
          {totalPages > 0 && (
            <>
              {" "}/ {totalPages.toLocaleString()}
              {plus}
            </>
          )}
        </span>
        <button type="button" aria-label="다음 쪽" title="다음 쪽" onClick={onNext} disabled={nextDisabled} className="irms-btn-ghost" style={arrow(nextDisabled)}>
          <Icon name="right" />
        </button>
      </nav>
      <span style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "8px" }}>
        {extra}
        {showSizeSelector && (
          <select
            aria-label="쪽당 건수"
            value={size}
            onChange={(e: ChangeEvent<HTMLSelectElement>) => onSizeChange?.(Number(e.target.value))}
            disabled={loading}
            style={{ height: "28px", padding: "0 8px", border: `1px solid ${c.borderStrong}`, borderRadius: theme.radius.md, background: c.surface, color: c.text, fontSize: theme.fontSize.sm }}
          >
            {sizeOptions.map((n) => (
              <option key={n} value={n}>
                {n}개
              </option>
            ))}
          </select>
        )}
      </span>
    </div>
  );
}
