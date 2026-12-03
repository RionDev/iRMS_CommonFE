// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

if (!window.matchMedia) {
  window.matchMedia = ((q: string) => ({
    matches: false, media: q, onchange: null,
    addListener: () => undefined, removeListener: () => undefined,
    addEventListener: () => undefined, removeEventListener: () => undefined, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}
// 이 환경의 localStorage 는 쓸 수 없는 것이 잡힌다 — 메모리 저장소로 바꾼다
const mem = new Map<string, string>();
Object.defineProperty(window, "localStorage", {
  configurable: true,
  value: {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, v),
    removeItem: (k: string) => void mem.delete(k),
    clear: () => mem.clear(),
  },
});
// jsdom 에는 scrollIntoView 가 없다
Element.prototype.scrollIntoView = () => undefined;

import {
  GuideTour,
  isGuideSeen,
  markGuideSeen,
  placeBubble,
  type GuideStep,
} from "../src/components/GuideTour";

const STEPS: GuideStep[] = [
  { target: "a", title: "첫째", body: "A 설명" },
  { target: "missing", title: "없는 것", body: "숨은 버튼" },
  { target: "b", title: "둘째", body: "B 설명" },
];

function Page({ onClose }: { onClose: (d: boolean) => void }) {
  return (
    <>
      <div data-guide="a">A</div>
      <div data-guide="b">B</div>
      <GuideTour steps={STEPS} onClose={onClose} />
    </>
  );
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("GuideTour", () => {
  it("화면에 없는 대상은 건너뛰고 순서대로 넘긴다", () => {
    const onClose = vi.fn();
    render(<Page onClose={onClose} />);
    expect(screen.getByText("첫째")).toBeInTheDocument();
    expect(screen.getByText("1 / 2")).toBeInTheDocument();
    fireEvent.click(screen.getByText("다음"));
    expect(screen.getByText("둘째")).toBeInTheDocument();
    expect(screen.queryByText("없는 것")).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("이전"));
    expect(screen.getByText("첫째")).toBeInTheDocument();
  });

  it("마지막 단계의 시작하기로 닫고, 체크 해제하면 dontShowAgain=false", () => {
    const onClose = vi.fn();
    render(<Page onClose={onClose} />);
    fireEvent.click(screen.getByText("다음"));
    fireEvent.click(screen.getByLabelText("다음부터 자동으로 띄우지 않기"));
    fireEvent.click(screen.getByText("시작하기"));
    expect(onClose).toHaveBeenCalledWith(false);
  });

  it("건너뛰기·Esc 는 기본으로 다시 안 띄움", () => {
    const onClose = vi.fn();
    render(<Page onClose={onClose} />);
    fireEvent.click(screen.getByText("건너뛰기"));
    expect(onClose).toHaveBeenCalledWith(true);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenLastCalledWith(true);
  });

  it("대상이 하나도 없으면 바로 닫는다", () => {
    const onClose = vi.fn();
    render(<GuideTour steps={[{ target: "none", title: "x", body: "y" }]} onClose={onClose} />);
    expect(onClose).toHaveBeenCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("본 기록", () => {
  it("사용자·화면별로 남는다", () => {
    expect(isGuideSeen(1, "sample/search")).toBe(false);
    markGuideSeen(1, "sample/search");
    expect(isGuideSeen(1, "sample/search")).toBe(true);
    expect(isGuideSeen(2, "sample/search")).toBe(false);
    expect(isGuideSeen(1, "sample/stats")).toBe(false);
  });
});

describe("placeBubble", () => {
  it("아래에 자리가 있으면 아래", () => {
    expect(placeBubble({ x: 100, y: 100, w: 200, h: 50 }, 150, 1400, 900).top).toBe(164);
  });
  it("아래가 모자라면 위", () => {
    expect(placeBubble({ x: 100, y: 600, w: 200, h: 250 }, 150, 1400, 900).top).toBe(436);
  });
  it("위아래 다 모자라면 오른쪽", () => {
    const p = placeBubble({ x: 100, y: 100, w: 400, h: 700 }, 200, 1400, 900);
    expect(p.left).toBe(514);
  });
  it("헤더 오른쪽 끝 버튼이면 화면 안으로 당긴다", () => {
    const p = placeBubble({ x: 1360, y: 16, w: 32, h: 32 }, 150, 1400, 900);
    expect(p.left).toBe(1400 - 320 - 12);
  });
});
