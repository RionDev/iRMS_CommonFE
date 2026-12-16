import { describe, expect, it } from "vitest";
import {
  isAdmin,
  Role,
  ROLE_LABEL,
  ROLE_OPTIONS,
  SIGNUP_ROLE_OPTIONS,
} from "../src/types/constants";

describe("isAdmin", () => {
  it("ADMIN 과 SYSTEM 만 true", () => {
    expect(isAdmin(Role.ADMIN)).toBe(true);
    expect(isAdmin(Role.SYSTEM)).toBe(true);
    expect(isAdmin(Role.LEAD)).toBe(false);
    expect(isAdmin(Role.MEMBER)).toBe(false);
    expect(isAdmin(Role.GUEST)).toBe(false);
    expect(isAdmin(undefined)).toBe(false);
    expect(isAdmin(null)).toBe(false);
  });
});

describe("SYSTEM 역할", () => {
  it("라벨은 시스템 관리자", () => {
    expect(Role.SYSTEM).toBe("SYSTEM");
    expect(ROLE_LABEL.SYSTEM).toBe("시스템 관리자");
  });
  it("선택지에는 없다", () => {
    expect(ROLE_OPTIONS.some((o) => o.value === Role.SYSTEM)).toBe(false);
    expect(SIGNUP_ROLE_OPTIONS.some((o) => o.value === Role.SYSTEM)).toBe(false);
  });
});
