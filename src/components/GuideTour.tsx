import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { useThemeStore } from "../stores/themeStore";

/**
 * 화면 사용 안내 — 한 단계씩 화면의 실제 위치를 밝히고 옆에 설명을 띄운다.
 * 대상은 `data-guide="<target>"` 속성으로 찾는다. 화면에 없는 대상(권한으로 숨은 버튼 등)의 단계는 건너뛴다.
 */
export interface GuideStep {
  /** 밝힐 요소의 `data-guide` 값 */
  target: string;
  title: string;
  body: string;
}

/** AppLayout `guide` prop */
export interface GuideConfig {
  /**
   * 안내 식별자 (`<앱>/<화면>`). 본 기록이 이 값으로 남는다.
   * 내용을 크게 바꿔 다시 보여 줘야 하면 끝에 `@2` 처럼 판을 붙인다.
   */
  id: string;
  steps: GuideStep[];
}

/** 헤더 설명(앱 이동·알림·내 메뉴) 본 기록 id — 어느 화면에서든 한 번 보면 자동 안내에서는 뺀다 */
export const HEADER_GUIDE_ID = "header";

/** 헤더 공통 단계 — 아직 안 본 사용자의 자동 안내와 `?` 로 연 안내에 AppLayout 이 붙인다 */
export const HEADER_GUIDE_STEPS: GuideStep[] = [
  { target: "header-apps", title: "앱 이동", body: "어느 화면에서든 여기서 다른 앱으로 바로 갈 수 있습니다." },
  { target: "header-bell", title: "알림", body: "빨간 점은 안 읽은 알림이 있다는 뜻입니다. 공지·업데이트는 읽으면 빠지고, API 키 만료·가입 요청은 처리할 때까지 남습니다." },
  { target: "header-profile", title: "내 메뉴", body: "비밀번호 변경, API 키 관리, 로그아웃이 여기 있습니다." },
];

/** 마지막에 항상 붙는 단계 */
export const HELP_GUIDE_STEP: GuideStep = {
  target: "header-help",
  title: "안내 다시 보기",
  body: "이 안내는 화면마다 처음 한 번만 뜹니다. 다시 보고 싶으면 언제든 ? 를 누르세요.",
};

const SEEN_PREFIX = "IRMS_GUIDE_SEEN:";

export function guideSeenKey(userIdx: number, id: string): string {
  return `${SEEN_PREFIX}${userIdx}:${id}`;
}

export function isGuideSeen(userIdx: number, id: string): boolean {
  try {
    return localStorage.getItem(guideSeenKey(userIdx, id)) === "1";
  } catch {
    return true; // 저장소를 못 쓰면 매번 띄우지 않는다
  }
}

export function markGuideSeen(userIdx: number, id: string): void {
  try {
    localStorage.setItem(guideSeenKey(userIdx, id), "1");
  } catch {
    // ignore
  }
}

function findTarget(target: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-guide="${target}"]`);
}

interface Rect { x: number; y: number; w: number; h: number }

const BUBBLE_W = 320;
const GAP = 14;
const PAD = 6;

/** 말풍선 위치: 아래 → 위 → 오른쪽 → 왼쪽 순으로 들어가는 곳, 화면 밖으로는 안 나가게 */
export function placeBubble(r: Rect, bubbleH: number, vw: number, vh: number): { top: number; left: number } {
  const clampX = (x: number) => Math.min(Math.max(12, x), Math.max(12, vw - BUBBLE_W - 12));
  const clampY = (y: number) => Math.min(Math.max(12, y), Math.max(12, vh - bubbleH - 12));
  const centerX = r.x + r.w / 2 - BUBBLE_W / 2;
  if (r.y + r.h + GAP + bubbleH <= vh - 12) return { top: r.y + r.h + GAP, left: clampX(centerX) };
  if (r.y - GAP - bubbleH >= 12) return { top: r.y - GAP - bubbleH, left: clampX(centerX) };
  const midY = clampY(r.y + r.h / 2 - bubbleH / 2);
  if (r.x + r.w + GAP + BUBBLE_W <= vw - 12) return { top: midY, left: r.x + r.w + GAP };
  if (r.x - GAP - BUBBLE_W >= 12) return { top: midY, left: r.x - GAP - BUBBLE_W };
  return { top: clampY(vh - bubbleH - 12), left: clampX(centerX) };
}

export function GuideTour({
  steps,
  onClose,
}: {
  steps: GuideStep[];
  /** 닫힐 때. `dontShowAgain` 은 "다음부터 자동으로 띄우지 않기" 체크 여부 */
  onClose: (dontShowAgain: boolean) => void;
}) {
  const { theme, isDarkMode } = useThemeStore();
  // 열릴 때(화면에 붙은 뒤) 화면에 있는 대상만 남긴다
  const [visible, setVisible] = useState<GuideStep[] | null>(null);
  useLayoutEffect(() => {
    setVisible(steps.filter((s) => findTarget(s.target)));
    // 열릴 때 한 번만 고른다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [bubbleH, setBubbleH] = useState(180);
  const [dontShow, setDontShow] = useState(true);
  const [bubbleEl, setBubbleEl] = useState<HTMLDivElement | null>(null);

  const count = visible?.length ?? 0;
  const step = visible?.[i];

  const measure = useCallback(() => {
    if (!step) return;
    const el = findTarget(step.target);
    if (!el) {
      setRect(null);
      return;
    }
    const b = el.getBoundingClientRect();
    setRect({ x: b.left, y: b.top, w: b.width, h: b.height });
  }, [step]);

  useLayoutEffect(() => {
    if (!step) return;
    const el = findTarget(step.target);
    el?.scrollIntoView({ block: "nearest", inline: "nearest" });
    measure();
  }, [step, measure]);

  useLayoutEffect(() => {
    if (bubbleEl) setBubbleH(bubbleEl.offsetHeight);
  }, [bubbleEl, i, rect]);

  useEffect(() => {
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [measure]);

  const close = useCallback(() => onClose(dontShow), [onClose, dontShow]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") setI((v) => Math.min(v + 1, count - 1));
      else if (e.key === "ArrowLeft") setI((v) => Math.max(v - 1, 0));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close, count]);

  useEffect(() => {
    if (visible && visible.length === 0) onClose(false);
  }, [visible, onClose]);

  if (!step) return null;

  const last = i === count - 1;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const pos = rect ? placeBubble(rect, bubbleH, vw, vh) : { top: vh / 2 - bubbleH / 2, left: vw / 2 - BUBBLE_W / 2 };
  const dim = isDarkMode ? "rgba(2,6,23,0.72)" : "rgba(15,23,42,0.55)";

  const btn = {
    minHeight: "34px",
    padding: "0 14px",
    borderRadius: theme.radius.sm,
    border: `1px solid ${theme.colors.border}`,
    background: theme.colors.surface,
    color: theme.colors.text,
    fontWeight: 600,
    fontSize: theme.fontSize.sm,
    cursor: "pointer",
  } as const;

  return (
    <div role="dialog" aria-modal="true" aria-label="사용 안내" style={{ position: "fixed", inset: 0, zIndex: 3000 }}>
      {/* 바깥 클릭 막기 — 안내 중에는 화면을 누르지 않는다 */}
      <div style={{ position: "absolute", inset: 0, background: rect ? "transparent" : dim }} />
      {rect && (
        <div
          data-testid="guide-spot"
          style={{
            position: "fixed",
            left: rect.x - PAD,
            top: rect.y - PAD,
            width: rect.w + PAD * 2,
            height: rect.h + PAD * 2,
            borderRadius: "10px",
            boxShadow: `0 0 0 9999px ${dim}`,
            outline: `2px solid ${theme.colors.primary}`,
            outlineOffset: "2px",
            pointerEvents: "none",
            transition: "all 0.2s ease",
          }}
        />
      )}
      <div
        ref={setBubbleEl}
        style={{
          position: "fixed",
          top: pos.top,
          left: pos.left,
          width: BUBBLE_W,
          boxSizing: "border-box",
          background: theme.colors.surface,
          color: theme.colors.text,
          border: `1px solid ${theme.colors.border}`,
          borderRadius: theme.radius.md,
          boxShadow: "0 12px 32px rgba(0,0,0,0.35)",
          padding: "16px 18px",
          fontFamily: theme.fontFamily,
        }}
      >
        <div style={{ fontWeight: 700, fontSize: theme.fontSize.lg, marginBottom: "6px" }}>{step.title}</div>
        <div style={{ fontSize: theme.fontSize.base, lineHeight: 1.6, color: theme.colors.textMuted, whiteSpace: "pre-line" }}>
          {step.body}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "14px" }}>
          <span style={{ marginRight: "auto", fontSize: theme.fontSize.sm, color: theme.colors.textMuted }}>
            {i + 1} / {count}
          </span>
          {!last && (
            <button
              onClick={close}
              style={{ background: "none", border: "none", color: theme.colors.textMuted, cursor: "pointer", fontSize: theme.fontSize.sm, minHeight: "34px" }}
            >
              건너뛰기
            </button>
          )}
          {i > 0 && (
            <button style={btn} onClick={() => setI(i - 1)}>
              이전
            </button>
          )}
          <button
            autoFocus
            style={{ ...btn, background: theme.colors.primary, borderColor: theme.colors.primary, color: theme.colors.primaryText }}
            onClick={() => (last ? close() : setI(i + 1))}
          >
            {last ? "시작하기" : "다음"}
          </button>
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "10px", fontSize: theme.fontSize.sm, color: theme.colors.textMuted, cursor: "pointer" }}>
          <input type="checkbox" checked={dontShow} onChange={(e) => setDontShow(e.target.checked)} />
          다음부터 자동으로 띄우지 않기
        </label>
      </div>
    </div>
  );
}
