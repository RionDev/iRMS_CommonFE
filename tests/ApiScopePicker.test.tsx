// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiScopePicker } from "../src/components/ApiScopePicker";

afterEach(cleanup);

const CHOICES = [
  { key: "sample_search", name: "샘플 검색", group: "샘플" },
  { key: "sample_download", name: "샘플 다운로드", group: "샘플", note: "꺼짐" },
  { key: "pattern_job", name: "패턴 키 추출 작업", group: "패턴", note: "권한 밖" },
];

describe("ApiScopePicker", () => {
  it("묶음별 한 줄, note 는 이름 뒤 꼬리표", () => {
    render(<ApiScopePicker choices={CHOICES} picked={["pattern_job"]} onChange={() => undefined} />);
    const sample = screen.getByRole("group", { name: "샘플" });
    expect(within(sample).getByText("꺼짐")).toBeInTheDocument();
    expect(within(screen.getByRole("group", { name: "패턴" })).getByText("권한 밖")).toBeInTheDocument();
    expect(screen.getByText("1개 고름")).toBeInTheDocument();
  });

  it("묶음 전체 켜기 · 끄기는 그 묶음만", () => {
    const onChange = vi.fn();
    const { rerender } = render(<ApiScopePicker choices={CHOICES} picked={["pattern_job"]} onChange={onChange} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "샘플 전체" }));
    expect(onChange).toHaveBeenLastCalledWith(["pattern_job", "sample_search", "sample_download"]);
    rerender(<ApiScopePicker choices={CHOICES} picked={["pattern_job", "sample_search", "sample_download"]} onChange={onChange} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "샘플 전체" }));
    expect(onChange).toHaveBeenLastCalledWith(["pattern_job"]);
  });

  it("고를 것이 없으면 emptyText", () => {
    render(<ApiScopePicker choices={[]} picked={[]} onChange={() => undefined} emptyText="이 키 주인이 쓸 수 있는 API 가 없습니다." />);
    expect(screen.getByText("이 키 주인이 쓸 수 있는 API 가 없습니다.")).toBeInTheDocument();
  });
});
