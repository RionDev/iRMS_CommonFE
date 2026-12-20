import type { CSSProperties, ReactNode } from "react";
import { useThemeStore } from "../stores/themeStore";

/** tbody row 고정 높이. useFixedPageSize 의 rowHeight 와 일치해야 함. */
export const TABLE_ROW_H = 40;
/** thead 고정 높이. useFixedPageSize 의 overhead 계산에 쓰인다. */
export const TABLE_THEAD_H = 36;

export interface TableColumn<T> {
  /** 고유 키. React key 및 기본 value lookup 에 사용. */
  key: string;
  /** thead 에 표시할 컬럼명. */
  label: ReactNode;
  /** 셀 컨텐츠 커스텀 렌더. 미지정 시 `(item as any)[key]` 를 그대로 출력. */
  render?: (item: T) => ReactNode;
  /** 개별 td 스타일 오버라이드 (예: display flex + gap 등). */
  cellStyle?: CSSProperties;
  /**
   * 칸 폭. 짧은 값 칸(형식 · 크기 · 날짜 · 상태)은 px 로 고정하고 긴 글 칸(제목 · 이름)은 비워 둔다 —
   * 넓은 화면에서 남는 폭은 비운 칸이 가져간다. 하나라도 주면 표가 `table-layout: fixed` 가 되어 넘치는 글은 … 로 줄인다.
   */
  width?: string;
  /** 숫자 · 크기 칸은 "right" (자릿수 맞춤). 기본 왼쪽 */
  align?: "left" | "center" | "right";
  /** 보조 값 칸 — 글자를 한 단계 흐리게 (올린 사람 · 날짜 등) */
  muted?: boolean;
}

export interface BaseTableProps<T> {
  items: T[];
  columns: TableColumn<T>[];
  /** 행 클릭 콜백. 셀 내부 인터랙티브 요소에선 `e.stopPropagation()` 필요. */
  onRowClick?: (item: T) => void;
  /** React key 추출. 기본값은 `(item as any).idx`. */
  rowKey?: (item: T) => string | number;
  /** 선택(열려 있는) 행 — 연한 파랑으로 남는다 */
  isSelected?: (item: T) => boolean;
  /** 표 머리를 위에 붙여 둔다 (표 안에서 세로 스크롤할 때) */
  stickyHeader?: boolean;
}

/**
 * 표 — 머리 36px · 줄 40px · 왼쪽 정렬 · 줄 올림 시 연한 파랑.
 *
 * 카드(`TableBlock`) · 쪽 넘김(`Pagination`)은 페이지가 조립하거나 `PagedTable` 을 쓴다.
 * 고정 높이(`TABLE_ROW_H`, `TABLE_THEAD_H`)는 `useFixedPageSize` 계산과 같은 값이다.
 * 제목처럼 눌러 여는 칸은 글자에 `className="irms-title-link"` 를 주면 줄 올림 때 밑줄이 생긴다.
 */
export function BaseTable<T>({
  items,
  columns,
  onRowClick,
  rowKey,
  isSelected,
  stickyHeader = false,
}: BaseTableProps<T>) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  const getKey = rowKey ?? ((item: T) => (item as { idx?: string | number }).idx ?? "");
  const fixed = columns.some((col) => col.width);

  const thStyle: CSSProperties = {
    height: `${TABLE_THEAD_H}px`,
    padding: "0 16px",
    background: c.tableHead,
    color: c.textSecondary,
    fontSize: theme.fontSize.sm,
    fontWeight: 600,
    textAlign: "left",
    whiteSpace: "nowrap",
    borderBottom: `1px solid ${c.border}`,
    boxSizing: "border-box",
    ...(stickyHeader ? { position: "sticky", top: 0, zIndex: 1 } : {}),
  };
  const tdStyle: CSSProperties = {
    height: `${TABLE_ROW_H}px`,
    padding: "0 16px",
    // 바탕색은 주지 않는다 — 카드 바탕이 비치고, 줄 올림 · 선택(GlobalStyle .irms-row)의 연한 파랑이 먹는다 (인라인 바탕은 그 규칙을 덮는다)
    borderBottom: `1px solid ${c.borderSubtle}`,
    whiteSpace: "nowrap",
    boxSizing: "border-box",
    ...(fixed ? { overflow: "hidden", textOverflow: "ellipsis" } : {}),
  };

  return (
    <table
      style={{
        width: "100%",
        borderCollapse: "separate",
        borderSpacing: 0,
        tableLayout: fixed ? "fixed" : "auto",
        color: c.text,
        fontSize: theme.fontSize.base,
      }}
    >
      <thead>
        <tr>
          {columns.map((col) => (
            <th key={col.key} scope="col" style={{ ...thStyle, width: col.width, textAlign: col.align ?? "left" }}>
              {col.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr
            key={getKey(item)}
            className={onRowClick ? "irms-row irms-row-click" : "irms-row"}
            aria-selected={isSelected?.(item) || undefined}
            onClick={onRowClick ? () => onRowClick(item) : undefined}
          >
            {columns.map((col) => (
              <td
                key={col.key}
                style={{
                  ...tdStyle,
                  textAlign: col.align ?? "left",
                  color: col.muted ? c.textSecondary : undefined,
                  fontVariantNumeric: col.align === "right" ? "tabular-nums" : undefined,
                  ...col.cellStyle,
                }}
              >
                {col.render ? col.render(item) : ((item as Record<string, unknown>)[col.key] as ReactNode)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
