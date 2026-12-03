import type { Inbox, NoticeDetail } from "../types/notification";
import apiClient from "./apiClient";

/**
 * 내 알림 목록 (최근 30일, 최신순).
 * background=true 면 401 이어도 토큰 갱신을 하지 않는다 — 벨의 주기 조회가 유휴 세션을 연장하지 않게.
 */
export async function getInbox(opts: { background?: boolean } = {}): Promise<Inbox> {
  const res = await apiClient.get<Inbox>("/api/notice/me", { skipAuthRefresh: opts.background });
  return res.data;
}

/** 읽음 기록 — 남은 안 읽은 개수를 돌려준다 */
export async function markRead(keys: string[]): Promise<number> {
  const res = await apiClient.post<{ unread: number }>("/api/notice/me/read", { keys });
  return res.data.unread;
}

/** 공지·업데이트 본문 — 받는 사람이 아니면 404 */
export async function getNoticeDetail(idx: number): Promise<NoticeDetail> {
  const res = await apiClient.get<NoticeDetail>(`/api/notice/me/notices/${idx}`);
  return res.data;
}
