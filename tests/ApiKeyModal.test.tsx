// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

if (!window.matchMedia) {
  window.matchMedia = ((q: string) => ({
    matches: false, media: q, onchange: null,
    addListener: () => undefined, removeListener: () => undefined,
    addEventListener: () => undefined, removeEventListener: () => undefined, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

vi.mock("../src/services/apiKeyService", () => ({
  listApiKeys: vi.fn(),
  createApiKey: vi.fn(),
  revokeApiKey: vi.fn(),
  revealApiKey: vi.fn(),
}));

import { ApiKeyModal } from "../src/components/ApiKeyModal";
import * as svc from "../src/services/apiKeyService";
import { useFeaturesStore } from "../src/stores/featuresStore";
import type { ApiKeyItem, ApiKeyListResponse } from "../src/types/apiKey";

const base: ApiKeyItem = {
  idx: 1, name: "수집기", key_prefix: "irms_abcdefg", expires_at: null, last_used_at: null,
  usage_today: 3, created_at: "2026-12-01T10:00:00", copyable: true, revoked_by_admin: false, unlimited: false,
};

function list(over: Partial<ApiKeyListResponse["limits"]> = {}, keys: ApiKeyItem[] = [base]): ApiKeyListResponse {
  return {
    limits: { per_minute: 60, per_day: 5000, max_active: 5, unlimited_allowed: true, search_max_results: 1000, ...over },
    api_keys: keys,
  };
}

beforeEach(() => {
  vi.mocked(svc.listApiKeys).mockResolvedValue(list());
  vi.mocked(svc.createApiKey).mockResolvedValue({
    idx: 2, name: "새 키", key: "irms_NEWKEY", key_prefix: "irms_NEWKEY", expires_at: null, unlimited: false,
  });
  vi.mocked(svc.revokeApiKey).mockResolvedValue(undefined as never);
});
afterEach(() => {
  cleanup();
  useFeaturesStore.setState({ byPath: {} });
  vi.clearAllMocks();
});

describe("ApiKeyModal", () => {
  it("공개 API 안내 — Swagger 링크와 검색 최대 건수", async () => {
    render(<ApiKeyModal isOpen onClose={() => undefined} />);
    expect(await screen.findByText(/검색 한 번에 최대 1,000건/)).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /사용법 문서/ });
    expect(link).toHaveAttribute("href", `${window.location.origin}/openapi/docs`);
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("검색이 꺼져 있으면 그렇게 보여 준다", async () => {
    vi.mocked(svc.listApiKeys).mockResolvedValue(list({ search_max_results: null }));
    render(<ApiKeyModal isOpen onClose={() => undefined} />);
    expect(await screen.findByText(/검색 꺼짐/)).toBeInTheDocument();
  });

  it("앱 고르기가 없다", async () => {
    render(<ApiKeyModal isOpen onClose={() => undefined} />);
    await screen.findByText("수집기");
    expect(screen.queryByText(/키로 쓸 앱/)).not.toBeInTheDocument();
    expect(screen.queryByRole("columnheader", { name: "앱" })).not.toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("앱 없이 이름·만료만으로 만든다", async () => {
    render(<ApiKeyModal isOpen onClose={() => undefined} />);
    await screen.findByText("수집기");
    fireEvent.change(screen.getByPlaceholderText("예: 샘플 수집 스크립트"), { target: { value: "새 키" } });
    fireEvent.click(screen.getByRole("button", { name: "만들기" }));
    await waitFor(() => expect(svc.createApiKey).toHaveBeenCalledWith({ name: "새 키", expires_in_days: 30 }));
    // 만든 직후 안내는 curl 이 아니라 Swagger — Authorize 에 키를 넣어 바로 실행
    expect(await screen.findByText(/Authorize/)).toBeInTheDocument();
    expect(screen.queryByText(/curl/)).not.toBeInTheDocument();
    const open = screen.getByRole("link", { name: "Swagger 열기" });
    expect(open).toHaveAttribute("href", `${window.location.origin}/openapi/docs`);
    expect(open).toHaveAttribute("target", "_blank");
  });

  it("관리자가 폐기한 키 — 상태 표시, 복사 없음, 목록에서 지우기만", async () => {
    vi.mocked(svc.listApiKeys).mockResolvedValue(
      list({}, [{ ...base, idx: 7, name: "막힌 키", revoked_by_admin: true }]),
    );
    render(<ApiKeyModal isOpen onClose={() => undefined} />);
    expect(await screen.findByText("관리자가 폐기")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "복사" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "무효화" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "목록에서 지우기" }));
    await waitFor(() => expect(svc.revokeApiKey).toHaveBeenCalledWith(7));
  });

  it("관리자 폐기 키는 활성 개수에 세지 않는다", async () => {
    const revoked = Array.from({ length: 5 }, (_, i) => ({ ...base, idx: 10 + i, name: `막힘${i}`, revoked_by_admin: true }));
    vi.mocked(svc.listApiKeys).mockResolvedValue(list({}, revoked));
    render(<ApiKeyModal isOpen onClose={() => undefined} />);
    await screen.findByText("막힘0");
    expect(screen.getByPlaceholderText("예: 샘플 수집 스크립트")).not.toBeDisabled();
  });

  describe("무제한 — 만들 때만 (시스템 관리자)", () => {
    const allowUnlimited = () =>
      useFeaturesStore.setState({ byPath: { "/admin": { keys: ["openapi_manage", "openapi_unlimited"], loaded: true } } });

    it("기능 openapi_unlimited 가 없으면 체크가 안 보인다 (다른 관리자 포함)", async () => {
      useFeaturesStore.setState({ byPath: { "/admin": { keys: ["openapi_manage", "openapi_usage"], loaded: true } } });
      render(<ApiKeyModal isOpen onClose={() => undefined} />);
      await screen.findByText("수집기");
      expect(screen.queryByRole("checkbox", { name: /무제한/ })).not.toBeInTheDocument();
      expect(screen.queryByText(/만든 뒤에는 바꿀 수 없습니다/)).not.toBeInTheDocument();
    });

    it("기능이 있으면 체크와 안내가 보이고, 체크하면 unlimited 로 만든다", async () => {
      allowUnlimited();
      vi.mocked(svc.createApiKey).mockResolvedValue({
        idx: 3, name: "photon-tool", key: "irms_UNL", key_prefix: "irms_UNL", expires_at: null, unlimited: true,
      });
      render(<ApiKeyModal isOpen onClose={() => undefined} />);
      await screen.findByText("수집기");
      const box = screen.getByRole("checkbox", { name: /무제한/ });
      expect(box).not.toBeChecked();
      expect(
        screen.getByText(
          "분당 · 하루 한도를 세지 않습니다. 만든 뒤에는 바꿀 수 없습니다(그만 쓰려면 폐기). 호출은 사용 로그에 그대로 남습니다.",
        ),
      ).toBeInTheDocument();
      fireEvent.click(box);
      fireEvent.change(screen.getByPlaceholderText("예: 샘플 수집 스크립트"), { target: { value: "photon-tool" } });
      fireEvent.click(screen.getByRole("button", { name: "만들기" }));
      await waitFor(() =>
        expect(svc.createApiKey).toHaveBeenCalledWith({ name: "photon-tool", expires_in_days: 30, unlimited: true }),
      );
      // 만든 뒤 체크는 풀린다
      await waitFor(() => expect(screen.getByRole("checkbox", { name: /무제한/ })).not.toBeChecked());
    });

    it("체크하지 않으면 unlimited 를 보내지 않는다", async () => {
      allowUnlimited();
      render(<ApiKeyModal isOpen onClose={() => undefined} />);
      await screen.findByText("수집기");
      fireEvent.change(screen.getByPlaceholderText("예: 샘플 수집 스크립트"), { target: { value: "보통" } });
      fireEvent.click(screen.getByRole("button", { name: "만들기" }));
      await waitFor(() => expect(svc.createApiKey).toHaveBeenCalledWith({ name: "보통", expires_in_days: 30 }));
    });

    it("무제한 키는 이름 옆 칩, 오늘 사용량은 한도 없이 숫자만", async () => {
      vi.mocked(svc.listApiKeys).mockResolvedValue(
        list({}, [
          { ...base, idx: 1, name: "photon-tool 확인", unlimited: true, usage_today: 12345 },
          { ...base, idx: 2, name: "샘플 수집", usage_today: 12 },
        ]),
      );
      render(<ApiKeyModal isOpen onClose={() => undefined} />);
      const row = (await screen.findByText("photon-tool 확인")).closest("tr")!;
      expect(row).toHaveTextContent("무제한");
      expect(row).toHaveTextContent("12,345");
      expect(row).not.toHaveTextContent("/ 5,000");
      const plain = screen.getByText("샘플 수집").closest("tr")!;
      expect(plain).not.toHaveTextContent("무제한");
      expect(plain).toHaveTextContent("12 / 5,000");
    });
  });
});
