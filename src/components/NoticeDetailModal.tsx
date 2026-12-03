import { useThemeStore } from "../stores/themeStore";
import type { NoticeDetail } from "../types/notification";
import { Modal } from "./Modal";

/** 공지·업데이트 본문 모달 — 벨과 포털 게시판이 같이 쓴다. missing 이면 "삭제되었거나…" 안내 */
export function NoticeDetailModal({
  detail,
  missing = false,
  onClose,
}: {
  detail: NoticeDetail | null;
  missing?: boolean;
  onClose: () => void;
}) {
  const { theme } = useThemeStore();
  return (
    <>
      <Modal isOpen={detail !== null} onClose={onClose} title={detail?.title ?? ""} maxWidth={560}>
        {detail && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ color: theme.colors.textMuted, fontSize: theme.fontSize.sm }}>
              {detail.kind === 1 ? "업데이트" : "공지"}
              {detail.app_name ? ` · ${detail.app_name}` : ""} · {new Date(detail.created_at).toLocaleString()}
            </div>
            <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.7, color: theme.colors.text }}>{detail.body}</div>
          </div>
        )}
      </Modal>
      <Modal isOpen={missing} onClose={onClose} title="알림" maxWidth={400}>
        <div style={{ color: theme.colors.text }}>삭제되었거나 더 이상 볼 수 없는 글입니다.</div>
      </Modal>
    </>
  );
}
