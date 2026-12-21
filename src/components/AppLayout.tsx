import {
  type FormEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { NavLink, useLocation } from "react-router-dom";
import apiClient from "../services/apiClient";
import { useAppsStore } from "../stores/appsStore";
import { useAuthStore } from "../stores/authStore";
import { useThemeStore } from "../stores/themeStore";
import type { AuthPayload } from "../types/auth";
import { ROLE_LABEL, TEAM_LABEL } from "../types/constants";
import { hasAppAccess } from "../utils/appPath";
import { Avatar } from "./Avatar";
import { Button } from "./Button";
import { Input } from "./Input";
import { HeaderIconButton } from "./HeaderIconButton";
import { Icon } from "./Icon";
import { Modal } from "./Modal";
import { NotificationBell } from "./NotificationBell";
import {
  GuideTour,
  HEADER_GUIDE_STEPS,
  HEADER_GUIDE_ID,
  HELP_GUIDE_STEP,
  isGuideSeen,
  markGuideSeen,
  type GuideConfig,
} from "./GuideTour";
import { ApiKeyModal } from "./ApiKeyModal";
import { CertGuideModal } from "./CertGuideModal";
import { GlobalStyle } from "../styles/GlobalStyle";
import { LAYOUT } from "../hooks/useFixedPageSize";

export interface SidebarLeaf {
  label: string;
  to: string;
  icon?: ReactNode;
}

export interface SidebarGroup {
  label: string;
  icon?: ReactNode;
  children: SidebarLeaf[];
}

export type SidebarItem = SidebarLeaf | SidebarGroup;

function isGroup(item: SidebarItem): item is SidebarGroup {
  return "children" in item;
}

function pathMatchesLeaf(pathname: string, to: string): boolean {
  // to 에 붙은 ?쿼리·#해시는 비교하지 않는다 (NavLink 활성 판정과 같게 경로만 본다)
  const path = to.split(/[?#]/)[0];
  return pathname === path || pathname.endsWith(path);
}

function findActiveLeaf(pathname: string, items: SidebarItem[]): SidebarLeaf | undefined {
  // 가장 긴(구체적인) 경로가 이긴다 — "/" 가 모든 화면에 맞지 않게
  let best: SidebarLeaf | undefined;
  for (const item of items) {
    for (const leaf of isGroup(item) ? item.children : [item]) {
      const path = leaf.to.split(/[?#]/)[0];
      const hit = path === "/" ? pathname === "/" || pathname === "" : pathMatchesLeaf(pathname, leaf.to);
      if (hit && (!best || path.length > best.to.split(/[?#]/)[0].length)) best = leaf;
    }
  }
  return best;
}

function findActiveGroup(
  pathname: string,
  items: SidebarItem[],
): SidebarGroup | undefined {
  for (const item of items) {
    if (isGroup(item) && item.children.some((c) => pathMatchesLeaf(pathname, c.to))) {
      return item;
    }
  }
  return undefined;
}

const SIDEBAR_COLLAPSED_KEY = "IRMS_SIDEBAR_COLLAPSED";

function getInitialCollapsed(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "true";
  } catch {
    return false;
  }
}

interface AppLayoutProps {
  /**
   * 머리 띠 제목 — 현재 화면 이름. 메뉴 묶음 안 화면이면 `{묶음} › {title}` 로 보인다.
   * 생략하면 앱 이름이 제목 자리에 온다 (예: 포털처럼 단일 화면).
   */
  title?: string;
  /** 머리 띠 제목 아래 설명 한 줄 — 이 화면에서 무엇을 하는지 사용자 말로 (예: "팀 문서를 찾고 올립니다") */
  description?: string;
  /** 머리 띠 왼쪽 화면 아이콘. 생략하면 지금 메뉴 항목의 아이콘 */
  icon?: ReactNode;
  /** 메뉴 맨 위 앱 이름 (예: "문서 도서관") */
  appName: string;
  /** 메뉴 맨 위 앱 아이콘. 생략하면 앱 목록(주소)에서 찾는다 */
  appIcon?: ReactNode;
  /** 사이드바 메뉴 항목. 빈 배열이면 메뉴 없이 브랜드 + 로그아웃만 표시. */
  sidebarItems?: SidebarItem[];
  /**
   * true면 사이드바를 렌더링하지 않는다 (예: 포털처럼 메뉴가 필요 없는
   * 허브 페이지). 로그아웃은 프로필 메뉴에서 가능하다.
   */
  hideSidebar?: boolean;
  /** 하단 푸터 버전 표시 */
  version?: string;
  /**
   * 본문 최대 너비. 기본 "none" — 넓은 화면에서도 본문을 꽉 채운다.
   * 글 위주 화면(설정 폼 등)만 "960px" 처럼 줄인다. 좌측 정렬.
   */
  contentMaxWidth?: string;
  /** 앱 전체 최소 너비. 기본 "1180px". 이보다 좁으면 가로 스크롤 */
  appMinWidth?: string;
  /**
   * 화면 사용 안내. 주면 헤더에 `?` 버튼이 생기고, 사용자가 이 화면에 처음 왔을 때 자동으로 뜬다.
   * 대상 요소에 `data-guide="<target>"` 를 단다. `docs/components.md` "GuideTour" 참조.
   */
  guide?: GuideConfig;
  children: ReactNode;
}

interface AppNavItem {
  label: string;
  href: string;
  icon: ReactNode;
}

const APP_NAV_ICON_PROPS = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const APP_NAV: AppNavItem[] = [
  {
    label: "샘플",
    href: "/sample/",
    icon: (
      <svg {...APP_NAV_ICON_PROPS}>
        <path d="M14.5 2v17.5c0 1.4-1.1 2.5-2.5 2.5s-2.5-1.1-2.5-2.5V2" />
        <path d="M8.5 2h7" />
        <path d="M14.5 16h-5" />
      </svg>
    ),
  },
  {
    label: "패턴",
    href: "/pattern/",
    icon: (
      <svg {...APP_NAV_ICON_PROPS}>
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
  {
    label: "빌드",
    href: "/build/",
    icon: (
      <svg {...APP_NAV_ICON_PROPS}>
        <path d="m15 12-8.5 8.5a2.12 2.12 0 1 1-3-3L12 9" />
        <path d="M17.64 15 22 10.64" />
        <path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91" />
      </svg>
    ),
  },
  {
    label: "업데이트",
    href: "/update/",
    icon: (
      <svg {...APP_NAV_ICON_PROPS}>
        <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
        <path d="M3 21v-5h5" />
      </svg>
    ),
  },
  {
    label: "서버",
    href: "/server/",
    icon: (
      <svg {...APP_NAV_ICON_PROPS}>
        <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
        <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
        <line x1="6" y1="6" x2="6.01" y2="6" />
        <line x1="6" y1="18" x2="6.01" y2="18" />
      </svg>
    ),
  },
  {
    label: "위협정보",
    href: "/threat/",
    icon: (
      <svg {...APP_NAV_ICON_PROPS}>
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
  },
  {
    label: "전용 백신",
    href: "/vaccine/",
    icon: (
      <svg {...APP_NAV_ICON_PROPS}>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    label: "문서 도서관",
    href: "/library/",
    icon: (
      <svg {...APP_NAV_ICON_PROPS}>
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
        <path d="M8 7h8" />
        <path d="M8 11h6" />
      </svg>
    ),
  },
  {
    label: "도구 배포",
    href: "/tool/",
    icon: (
      <svg {...APP_NAV_ICON_PROPS}>
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
        <line x1="12" y1="22.08" x2="12" y2="12" />
      </svg>
    ),
  },
  {
    label: "관리자 설정",
    href: "/admin/",
    icon: (
      <svg {...APP_NAV_ICON_PROPS}>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
];

export function ChangePasswordModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { theme } = useThemeStore();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setSuccess(false);
    setError(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (currentPassword === newPassword) {
      setError("새 비밀번호는 현재 비밀번호와 달라야 합니다.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("새 비밀번호가 일치하지 않습니다.");
      return;
    }
    try {
      await apiClient.post("/api/user/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
      });
      setSuccess(true);
    } catch {
      setError("비밀번호 변경에 실패했습니다.");
    }
  };

  const c = theme.colors;
  const box = (tone: "danger" | "success", text: string) => (
    <div
      role={tone === "danger" ? "alert" : "status"}
      style={{
        padding: "10px 12px",
        marginBottom: "16px",
        borderRadius: theme.radius.md,
        border: `1px solid ${tone === "danger" ? c.dangerSoftBorder : c.success}`,
        background: tone === "danger" ? c.dangerSoft : c.successSoft,
        color: tone === "danger" ? c.dangerSoftText : c.successSoftText,
        fontSize: theme.fontSize.base,
      }}
    >
      {text}
    </div>
  );
  const actions = (children: ReactNode) => (
    <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "20px" }}>{children}</div>
  );

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="비밀번호 변경">
      {success ? (
        <>
          {box("success", "비밀번호가 변경되었습니다.")}
          {actions(
            <Button type="button" onClick={handleClose} autoFocus>
              확인
            </Button>,
          )}
        </>
      ) : (
        <form onSubmit={handleSubmit}>
          {error && box("danger", error)}
          <Input
            label="현재 비밀번호"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            autoFocus
          />
          <Input
            label="새 비밀번호"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <Input
            label="새 비밀번호 확인"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          {actions(
            <>
              <Button type="button" variant="secondary" onClick={handleClose}>
                취소
              </Button>
              <Button type="submit">변경하기</Button>
            </>,
          )}
        </form>
      )}
    </Modal>
  );
}


function ProfileMenuButton({ icon, label, onClick }: { icon: ReactNode; label: string; onClick: () => void }) {
  const { theme } = useThemeStore();
  return (
    <button
      type="button"
      onClick={onClick}
      className="irms-menu-item"
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        gap: "10px",
        height: "36px",
        padding: "0 12px",
        border: "none",
        background: "transparent",
        color: theme.colors.text,
        cursor: "pointer",
        fontSize: theme.fontSize.base,
        fontFamily: theme.fontFamily,
        borderRadius: theme.radius.md,
        textAlign: "left",
      }}
    >
      <span style={{ display: "inline-flex", color: theme.colors.textSecondary }}>{icon}</span>
      {label}
    </button>
  );
}

const PROFILE_MENU_ICON_PROPS = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const pwChangeIcon = (
  <svg {...PROFILE_MENU_ICON_PROPS}>
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const logoutIcon = (
  <svg {...PROFILE_MENU_ICON_PROPS}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const certIcon = (
  <svg {...PROFILE_MENU_ICON_PROPS}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="9 12 11 14 15 10" />
  </svg>
);

const apiKeyIcon = (
  <svg {...PROFILE_MENU_ICON_PROPS}>
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
  </svg>
);


function ThemeToggle() {
  const { isDarkMode, toggleDarkMode } = useThemeStore();
  return (
    <HeaderIconButton onClick={toggleDarkMode} tooltip={isDarkMode ? "밝은 화면으로" : "어두운 화면으로"}>
      <Icon name={isDarkMode ? "sun" : "moon"} size={18} />
    </HeaderIconButton>
  );
}

const PORTAL_ICON = <Icon name="home" size={20} />;

/** 주소로 지금 앱을 찾는다 (메뉴 맨 위 앱 아이콘 · 앱 목록 강조) */
function currentApp(): AppNavItem | undefined {
  const path = window.location.pathname;
  return APP_NAV.find((app) => path.startsWith(app.href) || path === app.href.replace(/\/$/, ""));
}

function AppLauncher() {
  const { theme } = useThemeStore();
  const c = theme.colors;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { apps } = useAppsStore();
  const here = currentApp();

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const visibleApps = APP_NAV.filter((app) => hasAppAccess(apps, app.href));

  return (
    <div ref={ref} data-guide="header-apps" style={{ position: "relative" }}>
      <HeaderIconButton onClick={() => setOpen((v) => !v)} tooltip="앱 목록" expanded={open}>
        <Icon name="grid" size={18} />
      </HeaderIconButton>
      {open && (
        <div
          role="dialog"
          aria-label="앱 목록"
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            right: 0,
            width: "320px",
            padding: "12px",
            background: c.surface,
            color: c.text,
            border: `1px solid ${c.border}`,
            borderRadius: theme.radius.lg,
            boxShadow: theme.shadow.popover,
            zIndex: 1000,
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "4px",
          }}
        >
          <a
            href="/"
            aria-current={here ? undefined : "page"}
            className={here ? "irms-menu-item" : undefined}
            style={launcherTile(theme, !here)}
          >
            <span style={launcherIcon(theme, !here)}>{PORTAL_ICON}</span>
            포털
          </a>
          {visibleApps.map((app) => {
            const on = app.href === here?.href;
            return (
              <a
                key={app.href}
                href={app.href}
                aria-current={on ? "page" : undefined}
                className={on ? undefined : "irms-menu-item"}
                style={launcherTile(theme, on)}
              >
                <span style={launcherIcon(theme, on)}>{app.icon}</span>
                {app.label}
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}

function launcherTile(theme: ReturnType<typeof useThemeStore.getState>["theme"], on: boolean): React.CSSProperties {
  return {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
    padding: "12px 4px",
    borderRadius: theme.radius.md,
    textDecoration: "none",
    fontSize: theme.fontSize.sm,
    whiteSpace: "nowrap",
    color: on ? theme.colors.primarySoftText : theme.colors.text,
    background: on ? theme.colors.primarySoft : "transparent",
    fontWeight: on ? 600 : 400,
  };
}

function launcherIcon(theme: ReturnType<typeof useThemeStore.getState>["theme"], on: boolean): React.CSSProperties {
  return {
    width: "36px",
    height: "36px",
    borderRadius: theme.radius.lg,
    background: on ? theme.colors.surface : theme.colors.surfaceMuted,
    display: "grid",
    placeItems: "center",
  };
}

function ProfileMenu({
  user,
}: {
  user: AuthPayload;
}) {
  const { theme } = useThemeStore();
  const { logout } = useAuthStore();
  const [open, setOpen] = useState(false);
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div
      ref={ref}
      data-guide="header-profile"
      style={{ position: "relative" }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <button
        onClick={() => setOpen((v) => !v)}
        title={`${user.name} 님`}
        aria-label={`${user.name} 님 프로필 메뉴`}
        aria-expanded={open}
        style={{
          background: hover || open ? theme.colors.surfaceMuted : "none",
          border: "none",
          cursor: "pointer",
          padding: "2px",
          marginLeft: "4px",
          borderRadius: "50%",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "background 0.15s",
        }}
      >
        <Avatar name={user.name} size={32} />
      </button>
      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            right: 0,
            background: theme.colors.surface,
            color: theme.colors.text,
            border: `1px solid ${theme.colors.border}`,
            borderRadius: theme.radius.lg,
            boxShadow: theme.shadow.popover,
            zIndex: 1000,
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}
        >
          <div
            style={{
              padding: "16px",
              borderBottom: `1px solid ${theme.colors.border}`,
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <Avatar name={user.name} size={40} />
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "2px",
                minWidth: 0,
              }}
            >
              <span
                style={{
                  fontWeight: 600,
                  fontSize: theme.fontSize.lg,
                  color: theme.colors.text,
                }}
              >
                {user.name}
              </span>
              {user.team && (
                <span
                  style={{ fontSize: theme.fontSize.sm, color: theme.colors.textSecondary }}
                >
                  {TEAM_LABEL[user.team]}
                </span>
              )}
              <span
                style={{ fontSize: theme.fontSize.sm, color: theme.colors.textSecondary }}
              >
                {ROLE_LABEL[user.role] ?? user.role}
              </span>
            </div>
          </div>
          <div style={{ padding: "4px" }}>
            <ProfileMenuButton
              icon={pwChangeIcon}
              label="비밀번호 변경"
              onClick={() => {
                setOpen(false);
                setPwModalOpen(true);
              }}
            />
            <ProfileMenuButton
              icon={apiKeyIcon}
              label="API 키 관리"
              onClick={() => {
                setOpen(false);
                setKeyModalOpen(true);
              }}
            />
            <ProfileMenuButton
              icon={certIcon}
              label="인증서 설치"
              onClick={() => {
                setOpen(false);
                setCertModalOpen(true);
              }}
            />
            <div role="separator" style={{ height: "1px", background: theme.colors.border, margin: "4px 8px" }} />
            <ProfileMenuButton
              icon={logoutIcon}
              label="로그아웃"
              onClick={logout}
            />
          </div>
        </div>
      )}
      <ChangePasswordModal
        isOpen={pwModalOpen}
        onClose={() => setPwModalOpen(false)}
      />
      <ApiKeyModal
        isOpen={keyModalOpen}
        onClose={() => setKeyModalOpen(false)}
      />
      <CertGuideModal
        isOpen={certModalOpen}
        onClose={() => setCertModalOpen(false)}
      />
    </div>
  );
}

function navStyle(
  theme: ReturnType<typeof useThemeStore.getState>["theme"],
  active: boolean,
  collapsed: boolean,
  indented: boolean,
): React.CSSProperties {
  const c = theme.colors;
  return {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    height: "36px",
    padding: collapsed ? 0 : indented ? "0 12px 0 20px" : "0 12px",
    justifyContent: collapsed ? "center" : "flex-start",
    borderRadius: theme.radius.md,
    textDecoration: "none",
    fontSize: theme.fontSize.base,
    fontWeight: active ? 600 : 400,
    color: active ? c.sidebarActiveText : c.sidebarText,
    backgroundColor: active ? c.sidebarActive : "transparent",
    whiteSpace: "nowrap",
    overflow: "hidden",
    flexShrink: 0,
  };
}

function SidebarNavItem({
  item,
  collapsed,
  active,
  indented = false,
}: {
  item: SidebarLeaf;
  collapsed: boolean;
  active: boolean;
  indented?: boolean;
}) {
  const { theme } = useThemeStore();
  return (
    <NavLink
      to={item.to}
      end
      title={collapsed ? item.label : undefined}
      aria-current={active ? "page" : undefined}
      className="irms-nav"
      style={navStyle(theme, active, collapsed, indented)}
    >
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "20px",
          flexShrink: 0,
          color: active ? theme.colors.sidebarActiveIcon : "inherit",
        }}
      >
        {item.icon ?? <Icon name="page" size={18} />}
      </span>
      {!collapsed && <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{item.label}</span>}
    </NavLink>
  );
}

function SidebarNavGroup({
  group,
  collapsed,
  activeLeaf,
}: {
  group: SidebarGroup;
  collapsed: boolean;
  activeLeaf: SidebarLeaf | undefined;
}) {
  const { theme } = useThemeStore();
  if (group.children.length === 0) return null;
  const children = group.children.map((child) => (
    <SidebarNavItem key={child.to} item={child} collapsed={collapsed} active={child === activeLeaf} indented={!collapsed} />
  ));
  if (collapsed) {
    return (
      <div role="group" aria-label={group.label} style={{ display: "flex", flexDirection: "column", gap: "2px", paddingTop: "6px", marginTop: "6px", borderTop: `1px solid ${theme.colors.sidebarBorder}` }}>
        {children}
      </div>
    );
  }
  return (
    <div role="group" aria-label={group.label} style={{ display: "flex", flexDirection: "column", gap: "2px", marginTop: "8px" }}>
      <span
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          height: "28px",
          padding: "0 12px",
          fontSize: theme.fontSize.sm,
          fontWeight: 600,
          color: theme.colors.sidebarTextMuted,
          whiteSpace: "nowrap",
        }}
      >
        {group.label}
      </span>
      {children}
    </div>
  );
}

function Sidebar({
  appName,
  appIcon,
  items,
  collapsed,
  onToggle,
  onLogout,
}: {
  appName: string;
  appIcon: ReactNode;
  items: SidebarItem[];
  collapsed: boolean;
  onToggle: () => void;
  onLogout: () => void;
}) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  const { pathname } = useLocation();
  const activeLeaf = findActiveLeaf(pathname, items);
  const width = collapsed ? theme.layout.sideNavCollapsedWidth : theme.layout.sideNavWidth;

  return (
    <aside
      style={{
        width,
        flexShrink: 0,
        height: "100%",
        boxSizing: "border-box",
        backgroundColor: c.sidebarBackground,
        color: c.sidebarText,
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        padding: "12px",
        transition: "width 0.15s ease",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          padding: collapsed ? "8px 0 4px" : "8px 0 4px 4px",
          flexDirection: collapsed ? "column" : "row",
        }}
      >
        <a
          href="/"
          title={collapsed ? `${appName} — 포털로 가기` : "포털로 가기"}
          style={{ display: "flex", alignItems: "center", gap: "12px", flex: collapsed ? "0 0 auto" : 1, minWidth: 0, textDecoration: "none", color: "inherit" }}
        >
          <span
            style={{
              flex: "0 0 36px",
              width: "36px",
              height: "36px",
              borderRadius: theme.radius.lg,
              background: c.appIconBackground,
              color: c.appIconText,
              display: "grid",
              placeItems: "center",
            }}
          >
            {appIcon}
          </span>
          {!collapsed && (
            <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.3, minWidth: 0 }}>
              <small style={{ fontSize: theme.fontSize.sm, color: c.sidebarTextMuted }}>iRMS</small>
              <strong style={{ fontSize: theme.fontSize.xl, fontWeight: 600, color: "#ffffff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{appName}</strong>
            </span>
          )}
        </a>
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "메뉴 펼치기" : "메뉴 접기"}
          title={collapsed ? "메뉴 펼치기" : "메뉴 접기"}
          className="irms-nav"
          style={{
            width: "32px",
            height: "32px",
            flexShrink: 0,
            border: "none",
            background: "none",
            borderRadius: theme.radius.md,
            color: c.sidebarTextMuted,
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
            padding: 0,
          }}
        >
          <Icon name={collapsed ? "expand" : "collapse"} size={18} />
        </button>
      </div>

      <nav
        data-guide="sidebar"
        aria-label={`${appName} 메뉴`}
        style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden", display: "flex", flexDirection: "column", gap: "2px" }}
      >
        {items.map((item) =>
          isGroup(item) ? (
            <SidebarNavGroup key={item.label} group={item} collapsed={collapsed} activeLeaf={activeLeaf} />
          ) : (
            <SidebarNavItem key={item.to} item={item} collapsed={collapsed} active={item === activeLeaf} />
          ),
        )}
      </nav>

      <button
        type="button"
        onClick={onLogout}
        title={collapsed ? "로그아웃" : undefined}
        className="irms-nav"
        style={{
          ...navStyle(theme, false, collapsed, false),
          width: "100%",
          border: "none",
          background: "transparent",
          color: c.sidebarTextMuted,
          cursor: "pointer",
          fontFamily: theme.fontFamily,
        }}
      >
        <span style={{ display: "inline-flex", width: "20px", justifyContent: "center" }}>
          <Icon name="logout" size={18} />
        </span>
        {!collapsed && <span>로그아웃</span>}
      </button>
    </aside>
  );
}

export function AppLayout({
  title,
  description,
  icon,
  appName,
  appIcon,
  sidebarItems = [],
  hideSidebar = false,
  version,
  contentMaxWidth,
  appMinWidth = "1180px",
  guide,
  children,
}: AppLayoutProps) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  const { user, isAuthenticated, logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState<boolean>(getInitialCollapsed);
  const { pathname } = useLocation();
  const activeGroup = findActiveGroup(pathname, sidebarItems);
  const activeLeaf = findActiveLeaf(pathname, sidebarItems);
  const resolvedAppIcon = appIcon ?? currentApp()?.icon ?? PORTAL_ICON;
  const pageIcon = icon ?? activeLeaf?.icon ?? activeGroup?.icon ?? (hideSidebar ? resolvedAppIcon : <Icon name="page" size={18} />);
  const heading = title || appName;
  // null = 닫힘, auto = 처음 와서 자동, manual = ? 로 엶
  const [guideOpen, setGuideOpen] = useState<null | "auto" | "manual">(null);
  const guideId = guide?.id;
  const userIdx = user?.sub;

  useEffect(() => {
    document.title = title ? `${title} - ${appName} · iRMS` : `${appName} · iRMS`;
  }, [title, appName]);

  // 이 화면에 처음 왔으면 화면이 그려진 뒤 안내를 띄운다
  useEffect(() => {
    if (!guideId || userIdx == null || isGuideSeen(userIdx, guideId)) return;
    const t = window.setTimeout(() => setGuideOpen("auto"), 700);
    return () => window.clearTimeout(t);
  }, [guideId, userIdx]);

  // 헤더 설명은 ? 로 열었거나 아직 한 번도 안 봤을 때만 붙인다 (화면마다 반복하지 않게)
  const withHeader =
    guideOpen === "manual" || (guideOpen === "auto" && userIdx != null && !isGuideSeen(userIdx, HEADER_GUIDE_ID));
  const guideSteps = guide ? [...guide.steps, ...(withHeader ? HEADER_GUIDE_STEPS : []), HELP_GUIDE_STEP] : [];
  const closeGuide = useCallback(
    (dontShowAgain: boolean) => {
      setGuideOpen(null);
      if (dontShowAgain && guideId && userIdx != null) {
        markGuideSeen(userIdx, guideId);
        markGuideSeen(userIdx, HEADER_GUIDE_ID);
      }
    },
    [guideId, userIdx],
  );

  const toggleCollapsed = () => {
    setCollapsed((v) => {
      const next = !v;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <div
      style={{
        height: "100vh",
        minWidth: appMinWidth,
        display: "flex",
        backgroundColor: c.pageBackground,
        color: c.text,
        fontFamily: theme.fontFamily,
        fontSize: theme.fontSize.base,
      }}
    >
      <GlobalStyle />
      {!hideSidebar && (
        <Sidebar
          appName={appName}
          appIcon={resolvedAppIcon}
          items={sidebarItems}
          collapsed={collapsed}
          onToggle={toggleCollapsed}
          onLogout={logout}
        />
      )}

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, height: "100%" }}>
        <header
          style={{
            flex: `0 0 ${LAYOUT.HEADER_H}px`,
            zIndex: 10,
            backgroundColor: c.headerBackground,
            borderBottom: `1px solid ${c.border}`,
            padding: "0 24px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "16px",
            boxSizing: "border-box",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
            <span
              aria-hidden
              style={{
                flex: "0 0 36px",
                height: "36px",
                borderRadius: theme.radius.lg,
                background: hideSidebar ? c.appIconBackground : c.primarySoft,
                color: hideSidebar ? c.appIconText : c.primarySoftText,
                display: "grid",
                placeItems: "center",
              }}
            >
              {pageIcon}
            </span>
            <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.35, minWidth: 0 }}>
              <h1 style={{ margin: 0, fontSize: theme.fontSize.xl, fontWeight: 600, color: c.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {hideSidebar && title && <span style={{ color: c.textMuted, fontWeight: 500 }}>{appName} › </span>}
                {activeGroup && title && <span style={{ color: c.textMuted, fontWeight: 500 }}>{activeGroup.label} › </span>}
                {heading}
              </h1>
              {description && (
                <span style={{ fontSize: theme.fontSize.sm, color: c.textSecondary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {description}
                </span>
              )}
            </div>
          </div>
          {isAuthenticated && user && (
            <div style={{ display: "flex", alignItems: "center", gap: "4px", flexShrink: 0 }}>
              {guide && (
                <span data-guide="header-help" style={{ display: "inline-flex" }}>
                  <HeaderIconButton onClick={() => setGuideOpen("manual")} tooltip="사용 안내">
                    <Icon name="help" size={18} />
                  </HeaderIconButton>
                </span>
              )}
              <AppLauncher />
              <span data-guide="header-bell" style={{ display: "inline-flex" }}>
                <NotificationBell />
              </span>
              <ThemeToggle />
              <ProfileMenu user={user} />
            </div>
          )}
        </header>

        <main
          style={{
            flex: 1,
            minHeight: 0,
            overflow: "auto",
            display: "flex",
            flexDirection: "column",
            padding: "24px",
            maxWidth: contentMaxWidth ?? theme.layout.contentMaxWidth,
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          {children}
        </main>

        <footer
          style={{
            flex: `0 0 ${LAYOUT.FOOTER_H}px`,
            padding: "0 24px",
            borderTop: `1px solid ${c.border}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: theme.fontSize.sm,
            color: c.textSecondary,
            boxSizing: "border-box",
            userSelect: "none",
          }}
        >
          <span>iRMS · ISARC Resource Management System</span>
          <span style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <span>Engine Team</span>
            {version && <span style={{ fontVariantNumeric: "tabular-nums" }}>v{version}</span>}
          </span>
        </footer>
      </div>
      {guideOpen && guideSteps.length > 0 && (
        <GuideTour key={`${guideId}:${guideOpen}`} steps={guideSteps} onClose={closeGuide} />
      )}
    </div>
  );
}
