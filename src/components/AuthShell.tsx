import type { ReactNode } from "react";
import { useThemeStore } from "../stores/themeStore";
import { GlobalStyle } from "../styles/GlobalStyle";
import { Icon } from "./Icon";

/** 로그인 · 회원가입 왼쪽 판에 보이는 앱 — 이름만 (설명 없음) */
const AUTH_APPS: ReadonlyArray<[icon: string, name: string]> = [
  ["sample", "샘플"],
  ["pattern", "패턴"],
  ["build", "빌드"],
  ["update", "업데이트"],
  ["server", "서버"],
  ["threat", "위협정보"],
  ["shield", "전용 백신"],
  ["book", "문서 도서관"],
  ["tool", "도구 배포"],
];

interface AuthShellProps {
  title: string;
  lead: string;
  /** 오른쪽 입력 칸 너비 — 로그인 360, 회원가입 420 */
  width?: number;
  children: ReactNode;
}

/**
 * 로그인 · 회원가입 틀. 왼쪽은 앱 메뉴와 같은 남색 판(iRMS 이름 풀이 · 소개 · 앱 목록),
 * 오른쪽은 입력. 화면 너비 960px 아래에서는 왼쪽 판을 숨긴다.
 */
export function AuthShell({ title, lead, width = 360, children }: AuthShellProps) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  return (
    <>
      <GlobalStyle />
      <div style={{ minHeight: "100vh", display: "flex", background: c.pageBackground, color: c.text, fontFamily: theme.fontFamily }}>
        <aside
          className="irms-auth-side"
          style={{
            flex: "0 0 560px",
            boxSizing: "border-box",
            background: c.sidebarBackground,
            color: c.sidebarText,
            padding: "48px 56px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <strong style={{ fontSize: 22, fontWeight: 600, color: "#ffffff", lineHeight: 1.2 }}>iRMS</strong>
            <small style={{ fontSize: theme.fontSize.sm, color: c.sidebarTextMuted }}>ISARC Resource Management System</small>
          </div>
          <p style={{ margin: "auto 0 16px", fontSize: 22, fontWeight: 600, color: "#ffffff", lineHeight: 1.45 }}>
            ISARC 자원을
            <br />
            한곳에서 관리합니다
          </p>
          <p style={{ margin: "0 0 24px", maxWidth: 400 }}>
            샘플 · 패턴 · 위협정보부터 빌드 · 업데이트 · 서버, 문서와 도구까지 iRMS 에서 찾고 처리합니다.
          </p>
          <ul
            aria-label="iRMS 앱"
            style={{
              listStyle: "none",
              margin: "0 0 auto",
              padding: 0,
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 8,
              maxWidth: 448,
            }}
          >
            {AUTH_APPS.map(([icon, name]) => (
              <li
                key={name}
                className="irms-auth-app"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  height: 36,
                  padding: "0 10px",
                  borderRadius: theme.radius.md,
                  fontSize: theme.fontSize.base,
                }}
              >
                <span style={{ color: c.sidebarActiveIcon, display: "inline-flex" }}>
                  <Icon name={icon} />
                </span>
                {name}
              </li>
            ))}
          </ul>
        </aside>
        <main style={{ flex: 1, display: "grid", placeItems: "center", padding: "48px 24px", boxSizing: "border-box", overflow: "auto" }}>
          <div style={{ width: "100%", maxWidth: width }}>
            <h1 style={{ margin: "0 0 4px", fontSize: 20, fontWeight: 600, lineHeight: 1.4 }}>{title}</h1>
            <p style={{ margin: "0 0 24px", color: c.textSecondary }}>{lead}</p>
            {children}
          </div>
        </main>
      </div>
    </>
  );
}

/** 입력 위 빨간 오류 상자 */
export function AuthError({ children }: { children: ReactNode }) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  return (
    <div
      role="alert"
      style={{
        display: "flex",
        gap: 8,
        alignItems: "flex-start",
        padding: "8px 12px",
        marginBottom: 16,
        borderRadius: theme.radius.md,
        background: c.dangerSoft,
        color: c.dangerSoftText,
        border: `1px solid ${c.dangerSoftBorder}`,
      }}
    >
      <span style={{ display: "inline-flex", marginTop: 3 }}>
        <Icon name="alert" />
      </span>
      <span>{children}</span>
    </div>
  );
}

/** 입력 아래 안내 두 줄 (주 링크 · 작은 보조 줄) */
export function AuthLinks({ main, sub }: { main: ReactNode; sub?: ReactNode }) {
  const { theme } = useThemeStore();
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        marginTop: 20,
        color: theme.colors.textSecondary,
        textAlign: "center",
      }}
    >
      <span>{main}</span>
      {sub && <span style={{ fontSize: theme.fontSize.sm, color: theme.colors.textMuted }}>{sub}</span>}
    </div>
  );
}
