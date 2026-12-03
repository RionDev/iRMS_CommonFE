/** 헤더 알림 벨 — BE notice-service `/api/notice/me*` 응답 (필드명은 BE 그대로) */

export type InboxItemType = "notice" | "update" | "key" | "signup";

export interface InboxItem {
  /** 항목 키 — notice:<idx> · key-expiring:<idx> · key-expired:<idx> · signup */
  key: string;
  type: InboxItemType;
  title: string;
  /** 공지=작성 시각, 키=만료 시각, 가입=가장 최근 요청 시각 (ISO) */
  at: string;
  /** 처리해야 할 일(action)은 항상 false */
  read: boolean;
  /** 처리해야 할 일 (키 만료·가입 요청) — 읽음이 없고 처리되면 목록에서 빠진다 */
  action: boolean;
  /** 공지·업데이트일 때 본문 조회용 */
  notice_idx: number | null;
  /** 업데이트일 때 앱 이름 */
  app_name: string | null;
  /** 가입 요청 건수 */
  count: number | null;
}

export interface Inbox {
  unread: number;
  items: InboxItem[];
}

/** 게시판 항목 — 본문은 누를 때 getNoticeDetail */
export interface BoardItem {
  idx: number;
  /** 1=업데이트 내용, 2=공지사항 */
  kind: number;
  title: string;
  app_name: string | null;
  created_at: string;
  read: boolean;
}

export interface NoticeDetail {
  idx: number;
  /** 1=업데이트 내용, 2=공지사항 */
  kind: number;
  title: string;
  /** 일반 텍스트 (줄바꿈 유지) */
  body: string;
  app_name: string | null;
  created_at: string;
}
