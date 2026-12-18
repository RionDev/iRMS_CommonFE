import type { ReactNode } from "react";
import type { UsePagedNavResult } from "../hooks/usePagedNav";
import { useThemeStore } from "../stores/themeStore";
import { BaseTable, type TableColumn } from "./BaseTable";
import { ErrorBanner } from "./ErrorBanner";
import { Pagination } from "./Pagination";
import { TableBlock } from "./TableBlock";
import { TableEmptyState } from "./TableEmptyState";

export type PagedNav<T> = Pick<
  UsePagedNavResult<T>,
  "items" | "loading" | "page" | "totalPages" | "total" | "totalCapped" | "hasPrev" | "hasNext" | "prev" | "next"
>;

/**
 * 표 카드 한 벌 — [toolbar(검색 줄 · 거르기 띠)] · 오류 띠 · 표 · 빈 목록 · 쪽 넘김.
 * `usePagedNav` 결과를 그대로 받는다. 한 번에 다 오는 작은 목록은 `staticNav(items, loading)`.
 */
export function PagedTable<T>({
  nav,
  columns,
  rowKey,
  onRowClick,
  isSelected,
  empty,
  emptyHint,
  error,
  onRetry,
  toolbar,
  summary,
  footerExtra,
  dense = false,
  guide,
}: {
  nav: PagedNav<T>;
  columns: TableColumn<T>[];
  rowKey: (item: T) => string | number;
  onRowClick?: (item: T) => void;
  /** 열려 있는 줄 (상세가 떠 있을 때) */
  isSelected?: (item: T) => boolean;
  /** 빈 목록 첫 줄 — 예: "조건에 맞는 문서가 없습니다" */
  empty: ReactNode;
  /** 빈 목록 둘째 줄 — 다음에 할 일 (예: 조건을 줄이거나 초기화를 누르세요) · 버튼 */
  emptyHint?: ReactNode;
  /** 조회 실패 문구 — 있으면 표 위 빨간 띠로 보이고 빈 목록 문구는 숨긴다 */
  error?: string | null;
  /** 실패 띠의 [다시 시도] */
  onRetry?: () => void;
  /** 표 위 카드 안에 둘 것 — `<SearchBar inCard …>` · 거르기 띠 */
  toolbar?: ReactNode;
  /** 쪽 넘김 왼쪽 총 건수 자리를 바꾼다 */
  summary?: ReactNode;
  /** 쪽 넘김 오른쪽 끝 (예: CSV 받기) */
  footerExtra?: ReactNode;
  /** 칸 좌우 여백 16 → 10 (칸이 아주 많은 표) */
  dense?: boolean;
  /** 사용 안내 대상 이름 */
  guide?: string;
}) {
  const { theme } = useThemeStore();
  const showEmpty = !nav.loading && !error && nav.items.length === 0;
  return (
    <TableBlock guide={guide}>
      {toolbar}
      {error && <ErrorBanner onRetry={onRetry}>{error}</ErrorBanner>}
      {dense && <style>{`.irms-dense th, .irms-dense td { padding-left: 10px !important; padding-right: 10px !important; }`}</style>}
      <div
        className={dense ? "irms-dense" : undefined}
        style={{ flex: showEmpty || (nav.loading && nav.items.length === 0) ? "0 0 auto" : 1, minHeight: 0, overflow: "auto" }}
        aria-busy={nav.loading || undefined}
      >
        <BaseTable items={nav.items} columns={columns} rowKey={rowKey} onRowClick={onRowClick} isSelected={isSelected} stickyHeader />
      </div>
      {nav.loading && nav.items.length === 0 && <TableEmptyState>불러오는 중…</TableEmptyState>}
      {showEmpty && (
        <TableEmptyState>
          <b style={{ color: theme.colors.text, fontWeight: 600 }}>{empty}</b>
          {emptyHint && <span style={{ color: theme.colors.textMuted }}>{emptyHint}</span>}
        </TableEmptyState>
      )}
      <div style={{ marginTop: "auto" }}>
        <Pagination
          page={nav.page}
          totalPages={nav.totalPages}
          total={nav.total}
          totalCapped={nav.totalCapped}
          hasPrev={nav.hasPrev}
          hasNext={nav.hasNext}
          onPrev={nav.prev}
          onNext={nav.next}
          loading={nav.loading}
          summary={summary}
          extra={footerExtra}
        />
      </div>
    </TableBlock>
  );
}

/** 한 번에 다 오는 작은 목록용 nav. */
export function staticNav<T>(items: T[], loading: boolean): PagedNav<T> {
  return {
    items,
    loading,
    page: 1,
    totalPages: items.length > 0 ? 1 : 0,
    total: items.length,
    totalCapped: false,
    hasPrev: false,
    hasNext: false,
    prev: async () => {},
    next: async () => {},
  };
}
