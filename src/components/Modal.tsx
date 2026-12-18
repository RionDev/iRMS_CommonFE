import { type ReactNode, useEffect } from "react";
import { useThemeStore } from "../stores/themeStore";
import { Icon } from "./Icon";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  /** 제목 앞 아이콘 (상태 색은 넘기는 쪽이 정한다) */
  icon?: ReactNode;
  children: ReactNode;
  /** 본문 최대 너비. 기본 480px */
  maxWidth?: number | string;
  /** true 면 바깥 클릭으로 안 닫힘 — 입력 폼처럼 실수로 닫히면 안 되는 모달. ESC·닫기(✕)·취소·저장으로만 */
  staticBackdrop?: boolean;
}

export function Modal({
  isOpen,
  onClose,
  title,
  icon,
  children,
  maxWidth = 480,
  staticBackdrop = false,
}: ModalProps) {
  const { theme } = useThemeStore();

  // ESC 로 닫기 (열려 있을 때만)
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopImmediatePropagation(); onClose(); }   // 모달이 맨 위 — ESC 는 모달만 닫는다 (뒤의 드로어는 그대로)
    };
    window.addEventListener("keydown", onKey, true);   // capture — 드로어의 ESC 보다 먼저
    const prev = Number(document.body.dataset.modalOpen ?? "0");
    document.body.dataset.modalOpen = String(prev + 1);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      const n = Number(document.body.dataset.modalOpen ?? "1") - 1;
      if (n <= 0) delete document.body.dataset.modalOpen; else document.body.dataset.modalOpen = String(n);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: theme.colors.overlay,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
      }}
      onClick={staticBackdrop ? undefined : onClose}
    >
      <div
        style={{
          backgroundColor: theme.colors.surface,
          color: theme.colors.text,
          border: `1px solid ${theme.colors.border}`,
          borderRadius: "12px",
          boxShadow: theme.shadow.popover,
          padding: "20px 24px 24px",
          minWidth: "320px",
          maxWidth: typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth,
          maxHeight: "90vh",          // 내용이 화면보다 길면 모달 안에서 스크롤 (위아래 잘림 방지)
          overflowY: "auto",
          boxSizing: "border-box",
          fontFamily: theme.fontFamily,
        }}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: "12px", margin: "0 0 16px 0" }}>
          <h2 style={{ margin: 0, flex: 1, fontSize: theme.fontSize.xl, fontWeight: 600, lineHeight: 1.4, color: theme.colors.text, display: "flex", alignItems: "center", gap: "8px" }}>{icon}{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            title="닫기 (Esc)"
            style={{
              border: "none",
              background: "none",
              cursor: "pointer",
              color: theme.colors.textSecondary,
              width: "28px",
              height: "28px",
              borderRadius: theme.radius.md,
              display: "grid",
              placeItems: "center",
              padding: 0,
              margin: "-4px -8px 0 0",
            }}
            className="irms-btn-ghost"
          >
            <Icon name="x" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
