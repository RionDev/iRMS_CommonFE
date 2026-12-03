// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// 공통 themeStore 가 import 시점에 matchMedia 를 부른다 — jsdom 에는 없다
if (!window.matchMedia) {
  window.matchMedia = ((q: string) => ({
    matches: false, media: q, onchange: null,
    addListener: () => undefined, removeListener: () => undefined,
    addEventListener: () => undefined, removeEventListener: () => undefined, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

vi.mock("../src/services/notificationService", () => ({
  getInbox: vi.fn(),
  markRead: vi.fn(),
  getNoticeDetail: vi.fn(),
}));
vi.mock("../src/components/ApiKeyModal", () => ({ ApiKeyModal: () => null }));

import { NotificationBell } from "../src/components/NotificationBell";
import * as svc from "../src/services/notificationService";
import type { Inbox } from "../src/types/notification";

const at = "2026-12-03T10:00:00";
const INBOX: Inbox = {
  unread: 2,
  items: [
    { key: "key-expiring:9", type: "key", title: '"batch" 3일 뒤 만료', at: "2026-12-06T10:00:00", read: false, action: true, notice_idx: null, app_name: null, count: null },
    { key: "notice:5", type: "notice", title: "서버 점검 안내", at, read: false, action: false, notice_idx: 5, app_name: null, count: null },
    { key: "notice:4", type: "update", title: "통계 메뉴 추가", at, read: true, action: false, notice_idx: 4, app_name: "샘플", count: null },
  ],
};

beforeEach(() => {
  vi.mocked(svc.getInbox).mockResolvedValue(INBOX);
  vi.mocked(svc.markRead).mockResolvedValue(1);
  vi.mocked(svc.getNoticeDetail).mockResolvedValue({
    idx: 5, kind: 2, title: "서버 점검 안내", body: "12/5 02시\n점검합니다", app_name: null, created_at: at,
  });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("NotificationBell", () => {
  it("shows dot only when unread > 0", async () => {
    render(<NotificationBell />);
    expect(await screen.findByTestId("notification-dot")).toBeInTheDocument();
    cleanup();
    vi.mocked(svc.getInbox).mockResolvedValue({ unread: 0, items: [] });
    render(<NotificationBell />);
    await waitFor(() => expect(svc.getInbox).toHaveBeenCalled());
    expect(screen.queryByTestId("notification-dot")).toBeNull();
  });

  it("clicking notice marks read and opens modal", async () => {
    render(<NotificationBell />);
    await screen.findByTestId("notification-dot");
    fireEvent.click(screen.getByRole("button", { name: "알림" }));
    fireEvent.click(await screen.findByText("서버 점검 안내"));
    await waitFor(() => expect(svc.markRead).toHaveBeenCalledWith(["notice:5"]));
    expect(svc.getNoticeDetail).toHaveBeenCalledWith(5);
    expect(await screen.findByText(/점검합니다/)).toBeInTheDocument();
  });

  it("update item shows app name and type badge", async () => {
    render(<NotificationBell />);
    await screen.findByTestId("notification-dot");
    fireEvent.click(screen.getByRole("button", { name: "알림" }));
    expect(await screen.findByText("샘플 · 통계 메뉴 추가")).toBeInTheDocument();
    expect(screen.getByText("[업데이트]")).toBeInTheDocument();
    expect(screen.getByText("[키]")).toBeInTheDocument();
  });

  it("mark all sends only notice keys (action items stay until handled)", async () => {
    render(<NotificationBell />);
    await screen.findByTestId("notification-dot");
    fireEvent.click(screen.getByRole("button", { name: "알림" }));
    fireEvent.click(await screen.findByText("모두 읽음"));
    await waitFor(() => expect(svc.markRead).toHaveBeenCalledWith(["notice:5", "notice:4"]));
    // 키 만료는 처리 전이라 빨간 점이 남는다
    expect(screen.getByTestId("notification-dot")).toBeInTheDocument();
  });

  it("clicking a key item does not mark read and opens key modal", async () => {
    render(<NotificationBell />);
    await screen.findByTestId("notification-dot");
    fireEvent.click(screen.getByRole("button", { name: "알림" }));
    fireEvent.click(await screen.findByText('"batch" 3일 뒤 만료'));
    await new Promise((r) => setTimeout(r, 10));
    expect(svc.markRead).not.toHaveBeenCalled();
  });

  it("key item shows its expiry date on the right", async () => {
    render(<NotificationBell />);
    await screen.findByTestId("notification-dot");
    fireEvent.click(screen.getByRole("button", { name: "알림" }));
    expect(await screen.findByText("12/6 만료")).toBeInTheDocument();
  });

  it("has no link to a board (the portal is the board)", async () => {
    render(<NotificationBell />);
    await screen.findByTestId("notification-dot");
    fireEvent.click(screen.getByRole("button", { name: "알림" }));
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByText("전체 보기")).toBeNull();
  });

  it("empty list shows 새 알림이 없습니다", async () => {
    vi.mocked(svc.getInbox).mockResolvedValue({ unread: 0, items: [] });
    render(<NotificationBell />);
    await waitFor(() => expect(svc.getInbox).toHaveBeenCalled());
    fireEvent.click(screen.getByRole("button", { name: "알림" }));
    expect(await screen.findByText("새 알림이 없습니다")).toBeInTheDocument();
  });

  it("polls every 10 seconds", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      render(<NotificationBell />);
      await waitFor(() => expect(svc.getInbox).toHaveBeenCalledTimes(1));
      await vi.advanceTimersByTimeAsync(10_000);
      expect(svc.getInbox).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("polls as a background request (no token refresh)", async () => {
    render(<NotificationBell />);
    await waitFor(() => expect(svc.getInbox).toHaveBeenCalled());
    expect(svc.getInbox).toHaveBeenCalledWith({ background: true });
  });

  it("skips polling while the tab is hidden and debounces focus", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      render(<NotificationBell />);
      await waitFor(() => expect(svc.getInbox).toHaveBeenCalledTimes(1));
      Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
      await vi.advanceTimersByTimeAsync(31_000);
      expect(svc.getInbox).toHaveBeenCalledTimes(1);
      Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
      window.dispatchEvent(new Event("focus")); // 마지막 조회 10초 이후 → 조회
      await waitFor(() => expect(svc.getInbox).toHaveBeenCalledTimes(2));
      window.dispatchEvent(new Event("focus")); // 바로 다시 → 건너뜀
      expect(svc.getInbox).toHaveBeenCalledTimes(2);
    } finally {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
      vi.useRealTimers();
    }
  });

  it("hides dot when inbox request fails", async () => {
    vi.mocked(svc.getInbox).mockRejectedValue(new Error("network"));
    render(<NotificationBell />);
    await waitFor(() => expect(svc.getInbox).toHaveBeenCalled());
    expect(screen.queryByTestId("notification-dot")).toBeNull();
  });

  it("a poll that started before 모두 읽음 does not bring the dot back", async () => {
    render(<NotificationBell />);
    await screen.findByTestId("notification-dot");
    // 모두 읽음 직전에 1분 조회가 출발했다 (옛 상태를 들고 늦게 도착)
    let resolveStale: (v: Inbox) => void = () => undefined;
    vi.mocked(svc.getInbox).mockImplementationOnce(() => new Promise<Inbox>((r) => (resolveStale = r)));
    const now = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(now + 20_000);
    window.dispatchEvent(new Event("focus"));
    await waitFor(() => expect(svc.getInbox).toHaveBeenCalledTimes(2));
    vi.mocked(svc.getInbox).mockResolvedValue({ unread: 0, items: INBOX.items.map((i) => ({ ...i, read: true })) });
    fireEvent.click(screen.getByRole("button", { name: "알림" }));
    fireEvent.click(screen.getByText("모두 읽음"));
    await waitFor(() => expect(svc.getInbox).toHaveBeenCalledTimes(3));
    resolveStale(INBOX);
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByTestId("notification-dot")).toBeNull();
    vi.mocked(Date.now).mockRestore();
  });

  it("clicking a notice deleted meanwhile says so and refreshes", async () => {
    vi.mocked(svc.getNoticeDetail).mockRejectedValue({ response: { status: 404 } });
    render(<NotificationBell />);
    await screen.findByTestId("notification-dot");
    fireEvent.click(screen.getByRole("button", { name: "알림" }));
    fireEvent.click(await screen.findByText("서버 점검 안내"));
    expect(await screen.findByText("삭제되었거나 더 이상 볼 수 없는 글입니다.")).toBeInTheDocument();
    await waitFor(() => expect(vi.mocked(svc.getInbox).mock.calls.length).toBeGreaterThanOrEqual(2));
  });

  it("a notice disappears from the list once read", async () => {
    render(<NotificationBell />);
    await screen.findByTestId("notification-dot");
    fireEvent.click(screen.getByRole("button", { name: "알림" }));
    fireEvent.click(await screen.findByText("모두 읽음"));
    expect(screen.queryByText("서버 점검 안내")).toBeNull();
    expect(screen.queryByText("샘플 · 통계 메뉴 추가")).toBeNull();
    // 처리해야 할 일은 남는다
    expect(screen.getByText('"batch" 3일 뒤 만료')).toBeInTheDocument();
  });
});
