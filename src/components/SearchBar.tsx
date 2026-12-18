import type { FormEvent, ReactNode } from "react";
import { useThemeStore } from "../stores/themeStore";
import { LAYOUT } from "../hooks/useFixedPageSize";
import { Button } from "./Button";

interface SearchBarProps {
  onSearch: () => void;
  onReset?: () => void;
  children: ReactNode;
  /** 오른쪽 끝 동작 (예: 문서 올리기). 검색 · 초기화와 떨어져 놓인다 */
  actions?: ReactNode;
  /**
   * 표 카드(`TableBlock`) 맨 위에 넣을 때 — 카드 테두리 없이 아래 선만 긋는다(새 기본 배치).
   * false 면 따로 떨어진 카드(아래 여백 `LAYOUT.SEARCHBAR_MARGIN`).
   */
  inCard?: boolean;
  /** 사용 안내 대상 이름 (`data-guide`) */
  guide?: string;
}

/** 검색 줄 — [조건들] [검색] [초기화] ······ [actions]. 높이 `LAYOUT.SEARCHBAR_H`. */
export function SearchBar({ onSearch, onReset, children, actions, inCard = false, guide }: SearchBarProps) {
  const { theme } = useThemeStore();
  const c = theme.colors;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <form
      role="search"
      data-guide={guide}
      onSubmit={handleSubmit}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        height: `${LAYOUT.SEARCHBAR_H}px`,
        padding: "0 16px",
        boxSizing: "border-box",
        flexShrink: 0,
        backgroundColor: c.surface,
        ...(inCard
          ? { borderBottom: `1px solid ${c.border}` }
          : { border: `1px solid ${c.border}`, borderRadius: theme.radius.lg, marginBottom: `${LAYOUT.SEARCHBAR_MARGIN}px` }),
      }}
    >
      <div style={{ display: "flex", flex: "0 1 auto", minWidth: 0, gap: "8px", alignItems: "center" }}>{children}</div>
      <Button type="submit">검색</Button>
      {onReset && (
        <Button type="button" variant="ghost" onClick={onReset}>
          초기화
        </Button>
      )}
      <span style={{ flex: 1 }} />
      {actions}
    </form>
  );
}
