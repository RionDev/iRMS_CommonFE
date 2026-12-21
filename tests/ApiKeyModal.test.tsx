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
import type { ApiEndpointChoice, ApiKeyItem, ApiKeyListResponse } from "../src/types/apiKey";

const base: ApiKeyItem = {
  idx: 1, name: "수집기", key_prefix: "irms_abcdefg", expires_at: null, last_used_at: null,
  usage_today: 3, created_at: "2026-12-01T10:00:00", copyable: true, revoked_by_admin: false, unlimited: false,
  endpoints: ["샘플 검색"], endpoints_all: false,
};

// BE 가 거른 고를 수 있는 API (켜져 있고 내 역할로 쓸 수 있는 것, 목록 순서)
const CHOICES: ApiEndpointChoice[] = [
  { key: "sample_search", name: "샘플 검색", group: "샘플" },
  { key: "sample_download", name: "샘플 다운로드", group: "샘플" },
  { key: "pattern_search", name: "패턴 검색", group: "패턴" },
  { key: "pattern_job", name: "패턴 키 추출 작업", group: "패턴" },
];

function list(
  over: Partial<ApiKeyListResponse["limits"]> = {},
  keys: ApiKeyItem[] = [base],
  endpoints: ApiEndpointChoice[] = CHOICES,
): ApiKeyListResponse {
  return {
    limits: { per_minute: 60, per_day: 5000, max_active: 5, unlimited_allowed: true, search_max_results: 1000, ...over },
    api_keys: keys,
    endpoints,
  };
}

const nameBox = () => screen.getByPlaceholderText("예: 샘플 수집 스크립트");
const createBtn = () => screen.getByRole("button", { name: "만들기" });
const pick = (name: string) => fireEvent.click(screen.getByRole("checkbox", { name }));

beforeEach(() => {
  vi.mocked(svc.listApiKeys).mockResolvedValue(list());
  vi.mocked(svc.createApiKey).mockResolvedValue({
    idx: 2, name: "새 키", key: "irms_NEWKEY", key_prefix: "irms_NEWKEY", expires_at: null, unlimited: false,
    endpoints: ["sample_search"],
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

  it("앱 고르기는 없고, 쓸 수 있는 API 를 묶음별로 고른다", async () => {
    render(<ApiKeyModal isOpen onClose={() => undefined} />);
    await screen.findByText("수집기");
    expect(screen.queryByText(/키로 쓸 앱/)).not.toBeInTheDocument();
    expect(screen.queryByRole("columnheader", { name: "앱" })).not.toBeInTheDocument();
    const sample = screen.getByRole("group", { name: "샘플" });
    expect(sample).toHaveTextContent("샘플 검색");
    expect(sample).toHaveTextContent("샘플 다운로드");
    expect(screen.getByRole("group", { name: "패턴" })).toHaveTextContent("패턴 키 추출 작업");
    // BE 가 거른 것만 — 내 권한으로 못 쓰는 패턴 등록은 없다
    expect(screen.queryByRole("checkbox", { name: "패턴 등록" })).not.toBeInTheDocument();
  });

  it("이름 · 만료 · 쓸 수 있는 API 로 만든다 (API 를 안 고르면 만들기 꺼짐)", async () => {
    render(<ApiKeyModal isOpen onClose={() => undefined} />);
    await screen.findByText("수집기");
    fireEvent.change(nameBox(), { target: { value: "새 키" } });
    expect(createBtn()).toBeDisabled();
    expect(screen.getByText("하나 이상 고르세요")).toBeInTheDocument();
    pick("샘플 검색");
    expect(screen.getByText("1개 고름")).toBeInTheDocument();
    fireEvent.click(createBtn());
    await waitFor(() =>
      expect(svc.createApiKey).toHaveBeenCalledWith({ name: "새 키", expires_in_days: 30, endpoints: ["sample_search"] }),
    );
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
        endpoints: ["pattern_search"],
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
      fireEvent.change(nameBox(), { target: { value: "photon-tool" } });
      pick("패턴 검색");
      fireEvent.click(createBtn());
      await waitFor(() =>
        expect(svc.createApiKey).toHaveBeenCalledWith({
          name: "photon-tool", expires_in_days: 30, unlimited: true, endpoints: ["pattern_search"],
        }),
      );
      // 만든 뒤 체크는 풀린다
      await waitFor(() => expect(screen.getByRole("checkbox", { name: /무제한/ })).not.toBeChecked());
    });

    it("체크하지 않으면 unlimited 를 보내지 않는다", async () => {
      allowUnlimited();
      render(<ApiKeyModal isOpen onClose={() => undefined} />);
      await screen.findByText("수집기");
      fireEvent.change(nameBox(), { target: { value: "보통" } });
      pick("샘플 검색");
      fireEvent.click(createBtn());
      await waitFor(() =>
        expect(svc.createApiKey).toHaveBeenCalledWith({ name: "보통", expires_in_days: 30, endpoints: ["sample_search"] }),
      );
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

  describe("쓸 수 있는 API (키 범위)", () => {
    it("묶음 전체는 그 묶음 것을 모두 고르고, 보내는 순서는 목록 순서", async () => {
      render(<ApiKeyModal isOpen onClose={() => undefined} />);
      await screen.findByText("수집기");
      fireEvent.change(nameBox(), { target: { value: "패턴 키" } });
      pick("패턴 키 추출 작업");
      expect(screen.getByRole("checkbox", { name: "패턴 전체" })).toHaveProperty("indeterminate", true);
      pick("패턴 전체");
      expect(screen.getByRole("checkbox", { name: "패턴 검색" })).toBeChecked();
      expect(screen.getByRole("checkbox", { name: "샘플 검색" })).not.toBeChecked();
      fireEvent.click(createBtn());
      await waitFor(() =>
        expect(svc.createApiKey).toHaveBeenCalledWith({
          name: "패턴 키", expires_in_days: 30, endpoints: ["pattern_search", "pattern_job"],
        }),
      );
      // 만든 뒤 고른 것은 풀린다
      await waitFor(() => expect(screen.getByRole("checkbox", { name: "패턴 검색" })).not.toBeChecked());
    });

    it("묶음 전체를 다시 누르면 그 묶음만 풀린다", async () => {
      render(<ApiKeyModal isOpen onClose={() => undefined} />);
      await screen.findByText("수집기");
      pick("샘플 검색");
      pick("패턴 전체");
      pick("패턴 전체");
      expect(screen.getByRole("checkbox", { name: "패턴 검색" })).not.toBeChecked();
      expect(screen.getByRole("checkbox", { name: "샘플 검색" })).toBeChecked();
    });

    it("고를 수 있는 API 가 없으면 안내하고 만들 수 없다", async () => {
      vi.mocked(svc.listApiKeys).mockResolvedValue(list({}, [base], []));
      render(<ApiKeyModal isOpen onClose={() => undefined} />);
      expect(await screen.findByText("지금 내 권한으로 쓸 수 있는 공개 API 가 없습니다.")).toBeInTheDocument();
      fireEvent.change(nameBox(), { target: { value: "x" } });
      expect(createBtn()).toBeDisabled();
    });

    it("키 목록 이름 아래에 그 키로 쓸 수 있는 API", async () => {
      vi.mocked(svc.listApiKeys).mockResolvedValue(
        list({}, [
          { ...base, idx: 1, name: "둘", endpoints: ["샘플 검색", "샘플 다운로드"] },
          { ...base, idx: 2, name: "옛 키", endpoints: ["샘플 검색", "샘플 다운로드", "패턴 검색"], endpoints_all: true },
          { ...base, idx: 3, name: "빈 키", endpoints: [] },
        ]),
      );
      render(<ApiKeyModal isOpen onClose={() => undefined} />);
      expect((await screen.findByText("둘")).closest("td")).toHaveTextContent("샘플 검색 · 샘플 다운로드");
      expect(screen.getByText("옛 키").closest("td")).toHaveTextContent("전체 API");
      expect(screen.getByText("빈 키").closest("td")).toHaveTextContent("쓸 수 있는 API 없음");
    });

    it("고를 수 없는 API 로 400 이면 BE 문구를 그대로 보여 준다", async () => {
      vi.mocked(svc.createApiKey).mockRejectedValue({
        response: { status: 400, data: { detail: "고를 수 없는 API 가 있습니다: pattern_job" } },
      });
      render(<ApiKeyModal isOpen onClose={() => undefined} />);
      await screen.findByText("수집기");
      fireEvent.change(nameBox(), { target: { value: "x" } });
      pick("패턴 키 추출 작업");
      fireEvent.click(createBtn());
      expect(await screen.findByRole("alert")).toHaveTextContent("고를 수 없는 API 가 있습니다: pattern_job");
    });

    it("활성 키가 다 찼다는 409 문구가 목록을 다시 읽은 뒤에도 남는다", async () => {
      vi.mocked(svc.createApiKey).mockRejectedValue({ response: { status: 409, data: { detail: "x" } } });
      render(<ApiKeyModal isOpen onClose={() => undefined} />);
      await screen.findByText("수집기");
      fireEvent.change(nameBox(), { target: { value: "x" } });
      pick("샘플 검색");
      fireEvent.click(createBtn());
      expect(await screen.findByRole("alert")).toHaveTextContent("활성 키는 최대 5개입니다");
      await waitFor(() => expect(svc.listApiKeys).toHaveBeenCalledTimes(2));
      expect(screen.getByRole("alert")).toBeInTheDocument();
    });
  });
});
