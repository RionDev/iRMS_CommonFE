import { forwardRef, type CSSProperties, type ReactNode } from "react";
import { useThemeStore } from "../stores/themeStore";

export interface TableBlockProps {
  children: ReactNode;
  /** 안쪽 여백. 기본 "0" — 검색 줄 · 표 · 쪽 넘김이 각자 좌우 16px 를 갖는다 */
  padding?: string;
  /** 추가 스타일 오버라이드. 기본 스타일을 덮어씀. */
  style?: CSSProperties;
  /** 사용 안내 대상 이름 (`data-guide`) */
  guide?: string;
}

/**
 * 표 카드 — 위에서부터 [검색 줄(`SearchBar inCard`)] · [거르기 띠] · 표 · 쪽 넘김을 한 카드에 담는다.
 *
 * - flex column + `flex: 1` 로 부모 flex 컨테이너에서 남는 공간을 차지
 * - `overflow: hidden` 으로 측정 오차나 비정상 렌더 시 자식 오버플로우 클리핑
 * - forwardRef 로 높이 측정에 쓸 수 있다
 */
export const TableBlock = forwardRef<HTMLDivElement, TableBlockProps>(function TableBlock(
  { children, padding = "0", style, guide },
  ref,
) {
  const { theme } = useThemeStore();
  return (
    <div
      ref={ref}
      data-guide={guide}
      style={{
        display: "flex",
        flexDirection: "column",
        flex: 1,
        minHeight: 0,
        backgroundColor: theme.colors.surface,
        padding,
        borderRadius: theme.radius.lg,
        border: `1px solid ${theme.colors.border}`,
        overflow: "hidden",
        ...style,
      }}
    >
      {children}
    </div>
  );
});
