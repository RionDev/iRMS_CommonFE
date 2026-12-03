// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AxiosAdapter } from "axios";
import apiClient from "../src/services/apiClient";

// Node 25 의 내장 localStorage 가 jsdom 것을 가린다 — 테스트용 메모리 저장소
const store = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, String(v)),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
});

const reject401: AxiosAdapter = (config) =>
  Promise.reject(Object.assign(new Error("401"), { config, response: { status: 401, data: {}, config } }));

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("apiClient — 배경 요청(skipAuthRefresh)", () => {
  it("401 이어도 토큰 갱신·로그인 이동을 하지 않는다 (유휴 세션을 연장하지 않음)", async () => {
    localStorage.setItem("irms_access_token", "a");
    localStorage.setItem("irms_refresh_token", "r");
    const post = vi.spyOn((await import("axios")).default, "post");
    await expect(
      apiClient.get("/api/notice/me", { adapter: reject401, skipAuthRefresh: true }),
    ).rejects.toBeTruthy();
    expect(post).not.toHaveBeenCalled();
    expect(localStorage.getItem("irms_refresh_token")).toBe("r");
  });
});
