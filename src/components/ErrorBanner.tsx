import type { ReactNode } from "react";
import { useThemeStore } from "../stores/themeStore";
import { Button } from "./Button";
import { Icon } from "./Icon";

/** 표 카드 위 · 화면 위 오류 띠 — 무엇이 실패했는지 + [다시 시도]. 빈 목록과 헷갈리지 않게 따로 띄운다. */
export function ErrorBanner({ children, onRetry, inCard = true }: { children: ReactNode; onRetry?: () => void; inCard?: boolean }) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  return (
    <div
      role="alert"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        minHeight: "40px",
        padding: "6px 16px",
        boxSizing: "border-box",
        flexShrink: 0,
        background: c.dangerSoft,
        color: c.dangerSoftText,
        fontSize: theme.fontSize.base,
        ...(inCard
          ? { borderBottom: `1px solid ${c.dangerSoftBorder}` }
          : { border: `1px solid ${c.dangerSoftBorder}`, borderRadius: theme.radius.lg }),
      }}
    >
      <Icon name="alert" />
      <span style={{ flex: 1, whiteSpace: "pre-line" }}>{children}</span>
      {onRetry && (
        <Button size="sm" variant="secondary" onClick={onRetry}>
          다시 시도
        </Button>
      )}
    </div>
  );
}
