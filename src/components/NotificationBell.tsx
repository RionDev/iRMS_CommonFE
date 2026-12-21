import { useCallback, useEffect, useRef, useState } from "react";
import { getInbox, getNoticeDetail, markRead } from "../services/notificationService";
import { useThemeStore } from "../stores/themeStore";
import type { Inbox, InboxItem, InboxItemType, NoticeDetail } from "../types/notification";
import { ApiKeyModal } from "./ApiKeyModal";
import { Button } from "./Button";
import { HeaderIconButton } from "./HeaderIconButton";
import { Icon } from "./Icon";
import { NoticeDetailModal } from "./NoticeDetailModal";
import { Chip } from "./StatusBadge";

/** 새 알림 확인 주기 10초 — 창이 다시 활성화될 때도 확인한다 */
const POLL_MS = 10_000;
/** 창 활성화(focus) 조회는 마지막 조회 뒤 이 시간이 지났을 때만 */
const FOCUS_MIN_GAP_MS = 10_000;

/** 줄 앞 종류 — 회색 꼬리표 (색은 상태에만) */
const KIND: Record<InboxItemType, string> = {
  notice: "공지",
  update: "업데이트",
  key: "키",
  signup: "가입",
};

/** "방금" · "N분 전" · "N시간 전" · "어제" · "N일 전" */
function relativeTime(iso: string, now: Date = new Date()): string {
  const diff = now.getTime() - new Date(iso).getTime();
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "방금";
  if (min < 60) return `${min}분 전`;
  const hour = Math.floor(min / 60);
  if (hour < 24) return `${hour}시간 전`;
  const day = Math.floor(hour / 24);
  return day === 1 ? "어제" : `${day}일 전`;
}

/** 오른쪽 시각 — 키는 만료 날짜("12/6 만료"), 나머지는 상대 시각 */
function itemTime(item: InboxItem): string {
  if (item.type === "key") {
    const d = new Date(item.at);
    return `${d.getMonth() + 1}/${d.getDate()} 만료`;
  }
  return relativeTime(item.at);
}

function itemTitle(item: InboxItem): string {
  return item.type === "update" && item.app_name ? `${item.app_name} · ${item.title}` : item.title;
}

/**
 * 헤더 알림 벨 — 공지·업데이트 내용·API 키 만료·가입 요청 (BE notice-service).
 * 안 읽은 알림이 있으면 아이콘 왼쪽 위에 빨간 점. 공지·업데이트는 누르면 읽음으로 기록하고 목록에서 빠진다
 * (벨을 열기만 해서는 읽음이 되지 않는다). 키 만료·가입 요청은 처리해야 할 일이라 읽음이 없고,
 * 처리(키 폐기·가입 승인/거절)되어 목록에서 빠질 때까지 빨간 점이 남는다. 조회 실패는 조용히 무시하고 점을 숨긴다.
 */
export function NotificationBell() {
  const { theme } = useThemeStore();
  const [inbox, setInbox] = useState<Inbox>({ unread: 0, items: [] });
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<NoticeDetail | null>(null);
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const lastFetch = useRef(0);
  // 조회 순번 — 읽음 처리나 더 새 조회가 있으면 그 전에 출발한 조회 결과는 버린다 (옛 상태로 빨간 점이 되살아나지 않게)
  const seq = useRef(0);
  const [missing, setMissing] = useState(false);

  // 배경 요청 — 401 이어도 토큰을 갱신하지 않는다 (유휴 세션을 연장하지 않음). 실패하면 점을 숨긴다
  const refresh = useCallback(() => {
    lastFetch.current = Date.now();
    const mine = ++seq.current;
    getInbox({ background: true })
      .then((next) => mine === seq.current && setInbox(next))
      .catch(() => mine === seq.current && setInbox({ unread: 0, items: [] }));
  }, []);

  useEffect(() => {
    refresh();
    // 보이지 않는 탭은 조회하지 않는다
    const timer = window.setInterval(() => {
      if (!document.hidden) refresh();
    }, POLL_MS);
    const onFocus = () => {
      if (Date.now() - lastFetch.current >= FOCUS_MIN_GAP_MS) refresh();
    };
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [refresh]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const read = (keys: string[]) => {
    if (keys.length === 0) return;
    seq.current += 1;
    // 읽은 공지·업데이트는 목록에서 바로 뺀다 (서버도 다음 조회부터 내려 주지 않는다)
    setInbox((cur) => {
      const items = cur.items.filter((i) => i.action || !keys.includes(i.key));
      return { unread: items.filter((i) => !i.read).length, items };
    });
    markRead(keys).then(refresh).catch(refresh);
  };

  const unreadNotices = inbox.items.filter((i) => !i.action && !i.read);

  const openItem = (item: InboxItem) => {
    if (!item.action) read([item.key]);
    setOpen(false);
    if ((item.type === "notice" || item.type === "update") && item.notice_idx != null) {
      getNoticeDetail(item.notice_idx)
        .then(setDetail)
        .catch(() => {
          // 목록을 연 사이에 지워졌거나 대상에서 빠진 글 — 알리고 목록을 새로 받는다
          setMissing(true);
          refresh();
        });
    } else if (item.type === "key") {
      setKeyModalOpen(true);
    } else if (item.type === "signup") {
      window.location.href = "/admin/approval";
    }
  };

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <HeaderIconButton onClick={() => setOpen((v) => !v)} tooltip="알림" expanded={open}>
        <span style={{ position: "relative", display: "inline-flex" }}>
          <Icon name="bell" size={18} />
          {inbox.unread > 0 && (
            <span
              data-testid="notification-dot"
              style={{
                position: "absolute",
                top: "-2px",
                right: "-2px",
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: theme.colors.danger,
                boxShadow: `0 0 0 2px ${theme.colors.headerBackground}`,
              }}
            />
          )}
        </span>
      </HeaderIconButton>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            right: 0,
            width: "360px",
            maxHeight: "420px",
            display: "flex",
            flexDirection: "column",
            background: theme.colors.surface,
            color: theme.colors.text,
            border: `1px solid ${theme.colors.border}`,
            borderRadius: theme.radius.lg,
            boxShadow: theme.shadow.popover,
            zIndex: 1000,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              height: "44px",
              flex: "none",
              padding: "0 8px 0 14px",
              boxSizing: "border-box",
              borderBottom: `1px solid ${theme.colors.border}`,
              fontWeight: 600,
            }}
          >
            <span>알림</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => read(inbox.items.filter((i) => !i.action).map((i) => i.key))}
              disabled={unreadNotices.length === 0}
              title={unreadNotices.length === 0 ? "읽을 공지 · 업데이트가 없습니다" : undefined}
            >
              모두 읽음
            </Button>
          </div>
          <div style={{ overflowY: "auto" }}>
            {inbox.items.length === 0 ? (
              <div style={{ padding: "28px 14px", textAlign: "center", color: theme.colors.textMuted, fontSize: theme.fontSize.sm }}>
                새 알림이 없습니다
              </div>
            ) : (
              inbox.items.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => openItem(item)}
                  style={{
                    display: "flex",
                    width: "100%",
                    gap: "8px",
                    alignItems: "center",
                    height: "40px",
                    padding: "0 14px",
                    boxSizing: "border-box",
                    background: "none",
                    border: "none",
                    borderBottom: `1px solid ${theme.colors.border}`,
                    color: item.read ? theme.colors.textMuted : theme.colors.text,
                    fontWeight: item.read ? 400 : 600,
                    textAlign: "left",
                    cursor: "pointer",
                    fontSize: theme.fontSize.sm,
                    fontFamily: theme.fontFamily,
                  }}
                >
                  <span style={{ flexShrink: 0, fontWeight: 400, display: "inline-flex" }}>
                    <Chip>{KIND[item.type]}</Chip>
                  </span>
                  <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {itemTitle(item)}
                  </span>
                  <span style={{ flexShrink: 0, color: theme.colors.textMuted, fontWeight: 400, fontSize: theme.fontSize.sm }}>
                    {itemTime(item)}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      <NoticeDetailModal
        detail={detail}
        missing={missing}
        onClose={() => {
          setDetail(null);
          setMissing(false);
        }}
      />
      <ApiKeyModal isOpen={keyModalOpen} onClose={() => setKeyModalOpen(false)} />
    </div>
  );
}
