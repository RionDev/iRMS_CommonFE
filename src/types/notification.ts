/** 헤더 알림 벨 — BE notice-service `/api/notice/me*` 응답 (필드명은 BE 그대로) */

export type InboxItemType = "notice" | "update" | "key" | "signup";

export interface InboxItem {
  /** 읽음 키 — notice:<idx> · key-expiring:<idx> · key-expired:<idx> · signup:<idx> */
  key: string;
  type: InboxItemType;
  title: string;
  /** 정렬 기준 시각 (ISO) */
  at: string;
  read: boolean;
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
