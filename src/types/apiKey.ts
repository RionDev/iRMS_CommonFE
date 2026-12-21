/** GET /api/auth/api-keys 의 목록 항목. 전문은 없다. 키는 공개 API(/openapi/v1)에서만 쓴다. */
export interface ApiKeyItem {
  idx: number;
  name: string;
  key_prefix: string;
  expires_at: string | null;
  last_used_at: string | null;
  /** KST 오늘 호출 수 (무제한 키는 사용 로그 일별 합계) */
  usage_today: number;
  created_at: string;
  /** 원문이 보관돼 있어 다시 복사할 수 있는지 (이 기능 이전에 만든 키는 false) */
  copyable: boolean;
  /** 관리자가 폐기한 키 — 호출 불가, 주인은 목록에서 지우기만 할 수 있다 */
  revoked_by_admin: boolean;
  /** 무제한 키 — 분당 · 하루 한도를 세지 않는다. 만들 때만 정하고 바꿀 수 없다 */
  unlimited: boolean;
  /** 이 키로 부를 수 있는 공개 API 이름 (만들 때 고름, 목록 순서) */
  endpoints: string[];
  /** 지금 있는 공개 API 를 모두 부를 수 있는지 */
  endpoints_all: boolean;
}

/** 새 키에서 고를 수 있는 공개 API — 켜져 있고 요청자 역할 · 팀으로 쓸 수 있는 것만 (BE 가 거름) */
export interface ApiEndpointChoice {
  /** 엔드포인트 키 — 만들기 요청 endpoints 에 넣는 값 */
  key: string;
  name: string;
  /** 화면 묶음 (샘플 · 패턴 등) */
  group: string;
  /** 이름 뒤 회색 꼬리표 (관리자 범위 바꾸기: "꺼짐" · "권한 밖") */
  note?: string | null;
}

/** 현재 한도 (요청자 역할 기준, BE 환경변수 값). 하드코딩하지 말고 이 값을 표시한다. */
export interface ApiKeyLimits {
  per_minute: number;
  per_day: number;
  max_active: number;
  /** 무기한 키 발급 가능 여부 (GUEST 는 false) */
  unlimited_allowed: boolean;
  /** 공개 API 검색 한 번의 최대 건수 (관리자 설정). 검색이 꺼져 있으면 null */
  search_max_results: number | null;
}

export interface ApiKeyListResponse {
  limits: ApiKeyLimits;
  api_keys: ApiKeyItem[];
  /** 새 키에서 고를 수 있는 공개 API (목록 순서) */
  endpoints: ApiEndpointChoice[];
}

export interface CreateApiKeyRequest {
  name: string;
  /** 1~365. 생략/null 이면 무기한 */
  expires_in_days?: number | null;
  /** 무제한 키 — 시스템 관리자(/admin 기능 openapi_unlimited)만. 아니면 BE 403 */
  unlimited?: boolean;
  /** 이 키로 부를 수 있는 공개 API (엔드포인트 키, 하나 이상). 만든 뒤 바꿀 수 없다 */
  endpoints: string[];
}

/** 전문(key)은 이 응답에서만 받을 수 있다. */
export interface CreateApiKeyResponse {
  idx: number;
  name: string;
  key: string;
  key_prefix: string;
  expires_at: string | null;
  unlimited: boolean;
  endpoints: string[];
}
