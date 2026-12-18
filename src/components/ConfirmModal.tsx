import { useEffect, useRef, useState, type ReactNode } from "react";
import { useThemeStore } from "../stores/themeStore";
import { defaultErrorText } from "../utils/errorText";
import { Button } from "./Button";
import { Modal } from "./Modal";

/**
 * 확인 · 취소 창. 처음 포커스는 [취소] (Enter 한 번에 지워지지 않게).
 * onConfirm 이 실패하면 오류를 창 안에 보여 주고 닫지 않는다 — 다시 누를 수 있다.
 */
export function ConfirmModal({
  isOpen,
  title,
  children,
  confirmLabel = "확인",
  busyLabel = "처리 중…",
  danger = false,
  confirmDisabled = false,
  onConfirm,
  onClose,
  formatError = defaultErrorText,
}: {
  isOpen: boolean;
  title: string;
  children: ReactNode;
  confirmLabel?: string;
  busyLabel?: string;
  /** 지우기 · 끊기처럼 되돌릴 수 없는 동작 — 빨간 버튼 */
  danger?: boolean;
  /** 확인 버튼을 막는다(예: 사전 확인 중 · 통과 못 함) */
  confirmDisabled?: boolean;
  onConfirm: () => Promise<void> | void;
  onClose: () => void;
  /** 실패 문구 만들기 (기본: BE detail 그대로) */
  formatError?: (e: unknown) => string;
}) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setBusy(false);
    const t = window.setTimeout(() => cancelRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [isOpen]);

  const close = () => {
    if (busy) return;
    setError(null);
    onClose();
  };
  const run = async () => {
    setBusy(true);
    setError(null);
    try {
      await onConfirm();
      setBusy(false);
      onClose();
    } catch (e) {
      setError(formatError(e));
      setBusy(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={close} title={title} maxWidth={440}>
      <div style={{ fontSize: theme.fontSize.base, lineHeight: 1.7, color: c.textSecondary }}>{children}</div>
      {error && (
        <div
          role="alert"
          style={{
            marginTop: "16px",
            padding: "8px 12px",
            borderRadius: theme.radius.md,
            background: c.dangerSoft,
            color: c.dangerSoftText,
            border: `1px solid ${c.dangerSoftBorder}`,
            fontSize: theme.fontSize.sm,
            whiteSpace: "pre-line",
          }}
        >
          {error}
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "24px" }}>
        <Button ref={cancelRef} type="button" variant="secondary" onClick={close} disabled={busy}>
          취소
        </Button>
        <Button
          type="button"
          variant={danger ? "danger" : "primary"}
          onClick={run}
          busy={busy}
          busyLabel={busyLabel}
          disabled={confirmDisabled}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
