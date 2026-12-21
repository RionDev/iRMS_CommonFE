import { useThemeStore } from "../stores/themeStore";
import type { NoticeDetail } from "../types/notification";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { Chip } from "./StatusBadge";

/** "2026-12-03 15:02" — 다른 화면과 같은 날짜 형식 */
function dateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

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
            <div style={{ display: "flex", alignItems: "center", gap: "6px", color: theme.colors.textMuted, fontSize: theme.fontSize.sm }}>
              <Chip>{detail.kind === 1 ? "업데이트" : "공지"}</Chip>
              {detail.app_name && <Chip>{detail.app_name}</Chip>}
              <span style={{ marginLeft: "2px", fontVariantNumeric: "tabular-nums" }}>{dateTime(detail.created_at)}</span>
            </div>
            <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.7, color: theme.colors.text }}>{detail.body}</div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "8px" }}>
              <Button type="button" variant="secondary" onClick={onClose} autoFocus>
                닫기
              </Button>
            </div>
          </div>
        )}
      </Modal>
      <Modal isOpen={missing} onClose={onClose} title="볼 수 없는 글" maxWidth={400}>
        <div style={{ color: theme.colors.text }}>삭제되었거나 더 이상 볼 수 없는 글입니다.</div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "20px" }}>
          <Button type="button" variant="secondary" onClick={onClose} autoFocus>
            닫기
          </Button>
        </div>
      </Modal>
    </>
  );
}
