import type { ReactNode } from "react";
import { useThemeStore } from "../stores/themeStore";

/** info 진행 · 안내 / success 정상 · 완료 / warning 주의 · 대기 / danger 실패 · 끊김 / muted(neutral) 꺼짐 · 모름 */
export type StatusTone = "info" | "success" | "warning" | "danger" | "muted" | "neutral";

/** 상태를 말로 주는 값 — 앱 constants 의 상태 표 한 칸 */
export interface StatusMeta {
  label: string;
  tone: StatusTone;
}

/**
 * 상태 배지 — 연한 바탕 + 점 + 굵은 글자. 색은 상태에만 쓴다(태그 · 분류는 회색 `Chip`).
 * `meta` 로 주거나 `tone` + children 으로 준다.
 */
export function StatusBadge({
  meta,
  tone,
  title,
  children,
}: {
  meta?: StatusMeta;
  tone?: StatusTone;
  title?: string;
  children?: ReactNode;
}) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  const t = meta?.tone ?? tone ?? "muted";
  const [bg, fg, dot] = {
    info: [c.primarySoft, c.primarySoftText, c.primary],
    success: [c.successSoft, c.successSoftText, c.success],
    warning: [c.warningSoft, c.warningSoftText, c.warning],
    danger: [c.dangerSoft, c.dangerSoftText, c.danger],
    muted: [c.surfaceMuted, c.textSecondary, c.textMuted],
    neutral: [c.surfaceMuted, c.textSecondary, c.textMuted],
  }[t];
  return (
    <span
      title={title}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        height: "22px",
        padding: "0 8px",
        borderRadius: "999px",
        background: bg,
        color: fg,
        fontSize: theme.fontSize.sm,
        fontWeight: 600,
        whiteSpace: "nowrap",
        verticalAlign: "middle",
      }}
    >
      <i aria-hidden style={{ width: "6px", height: "6px", borderRadius: "50%", background: dot, flexShrink: 0 }} />
      {meta?.label ?? children ?? "?"}
    </span>
  );
}

/** 회색 꼬리표 — 태그 · 형식 · 분류처럼 상태가 아닌 값. */
export function Chip({ children, title }: { children: ReactNode; title?: string }) {
  const { theme } = useThemeStore();
  return (
    <span
      title={title}
      style={{
        display: "inline-flex",
        alignItems: "center",
        height: "22px",
        padding: "0 8px",
        borderRadius: theme.radius.sm,
        background: theme.colors.surfaceMuted,
        color: theme.colors.textSecondary,
        fontSize: theme.fontSize.sm,
        whiteSpace: "nowrap",
        verticalAlign: "middle",
      }}
    >
      {children}
    </span>
  );
}
