/**
 * 역할(Role) 상수 / 타입 / 라벨
 *
 * BE 와 규약: 전 구간 대문자 영어 string ("SYSTEM"|"ADMIN"|"LEAD"|"MEMBER"|"GUEST") 로
 * 주고받는다. FE 는 숫자↔문자열 변환을 하지 않는다. 사람에게 보여줄 때만
 * ROLE_LABEL 로 한국어 라벨을 조회한다.
 *
 * 참고: DB `users.role` 컬럼만 int idx 로 저장되며 BE 내부에서 변환한다.
 */

export const Role = {
  /** 시스템 관리자 — DB 에서만 부여, 웹에서 고르거나 바꿀 수 없다 */
  SYSTEM: "SYSTEM",
  ADMIN: "ADMIN",
  LEAD: "LEAD",
  MEMBER: "MEMBER",
  GUEST: "GUEST",
} as const;

export type RoleType = (typeof Role)[keyof typeof Role];

/** Admin 이상(ADMIN 또는 SYSTEM) 여부. `role === Role.ADMIN` 직접 비교 대신 쓴다. */
export function isAdmin(role: string | null | undefined): boolean {
  return role === Role.ADMIN || role === Role.SYSTEM;
}

/** 역할 code → 한국어 표시 라벨 */
export const ROLE_LABEL: Record<RoleType, string> = {
  SYSTEM: "시스템 관리자",
  ADMIN: "관리자",
  LEAD: "리드",
  MEMBER: "멤버",
  GUEST: "게스트",
};

/** `<option>` 생성용 — 관리자가 수정하는 UserForm 에서 사용 */
export const ROLE_OPTIONS: ReadonlyArray<{ value: RoleType; label: string }> = [
  { value: Role.ADMIN, label: ROLE_LABEL.ADMIN },
  { value: Role.LEAD, label: ROLE_LABEL.LEAD },
  { value: Role.MEMBER, label: ROLE_LABEL.MEMBER },
  { value: Role.GUEST, label: ROLE_LABEL.GUEST },
];

/** 자가 가입 폼(SignupForm) 에서 사용 — BE 정책상 MEMBER/GUEST 만 허용 */
export const SIGNUP_ROLE_OPTIONS: ReadonlyArray<{
  value: RoleType;
  label: string;
}> = [
  { value: Role.MEMBER, label: ROLE_LABEL.MEMBER },
  { value: Role.GUEST, label: ROLE_LABEL.GUEST },
];

/**
 * 팀(Team) 상수 / 타입 / 라벨
 *
 * BE 와 규약: 전 구간 대문자 영어 string ("ENGINE"|"ANALYST") 로 주고받는다.
 * DB `users.team` 컬럼만 int idx 로 저장되며 BE 내부에서 변환한다.
 */
export const Team = {
  ENGINE: "ENGINE",
  ANALYST: "ANALYST",
} as const;

export type TeamType = (typeof Team)[keyof typeof Team];

/** 팀 code → 한국어 표시 라벨 */
export const TEAM_LABEL: Record<TeamType, string> = {
  ENGINE: "Engine",
  ANALYST: "Analyst",
};

/** `<option>` 생성용 */
export const TEAM_OPTIONS: ReadonlyArray<{ value: TeamType; label: string }> = [
  { value: Team.ENGINE, label: TEAM_LABEL.ENGINE },
  { value: Team.ANALYST, label: TEAM_LABEL.ANALYST },
];

/**
 * 계정 상태(Status) 상수 / 타입 / 라벨
 *
 * VUser.status 는 name(대문자 영어 문자열)으로 주고받는다.
 * UpdateUserRequest.status 는 BE에서 int idx 로 받으므로 STATUS_CODE 로 변환해 전송한다.
 */
export const Status = {
  PENDING: "PENDING",
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
} as const;

export type StatusType = (typeof Status)[keyof typeof Status];

export const STATUS_LABEL: Record<StatusType, string> = {
  PENDING: "승인대기",
  ACTIVE: "활성",
  INACTIVE: "차단",
};

export const STATUS_CODE: Record<StatusType, number> = {
  PENDING: 1,
  ACTIVE: 2,
  INACTIVE: 3,
};

export const STATUS_OPTIONS: ReadonlyArray<{ value: StatusType; label: string }> = [
  { value: Status.PENDING, label: STATUS_LABEL.PENDING },
  { value: Status.ACTIVE, label: STATUS_LABEL.ACTIVE },
  { value: Status.INACTIVE, label: STATUS_LABEL.INACTIVE },
];
