import axios from "axios";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { AuthLinks, AuthShell } from "../components/AuthShell";
import { Button } from "../components/Button";
import { CertGuideModal } from "../components/CertGuideModal";
import { Icon } from "../components/Icon";
import { LoginForm } from "../components/LoginForm";
import { Modal } from "../components/Modal";
import { login } from "../services/authService";
import { useAuthStore } from "../stores/authStore";
import { useThemeStore } from "../stores/themeStore";

interface LoginPageProps {
  signupUrl?: string;
  defaultRedirect?: string;
}

export function LoginPage({ signupUrl = "/signup", defaultRedirect = "/" }: LoginPageProps) {
  const { theme } = useThemeStore();
  type AuthState = ReturnType<typeof useAuthStore.getState>;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [certOpen, setCertOpen] = useState(false);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const authLogin = useAuthStore((s: AuthState) => s.login);
  const isAuthenticated = useAuthStore((s: AuthState) => s.isAuthenticated);
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);

  const from = searchParams.get("redirect") || defaultRedirect;

  useEffect(() => {
    if (isAuthenticated) {
      window.location.href = from;
    }
  }, [from, isAuthenticated]);

  useEffect(() => {
    document.title = "로그인 · iRMS";
  }, []);

  const handleSubmit = async (id: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const normalizedId = id
        .trim()
        .replace(/[​-‍﻿]/g, "")
        .replace(/\s+/g, "");
      const res = await login({ id: normalizedId, password });
      authLogin({
        access_token: res.access_token,
        refresh_token: res.refresh_token,
      });
      if (!useAuthStore.getState().isAuthenticated) {
        setError("차단된 계정입니다. 관리자에게 문의하세요.");
        return;
      }
      window.location.href = from;
    } catch (caughtError: unknown) {
      if (axios.isAxiosError(caughtError)) {
        const detail = caughtError.response?.data?.detail;
        if (typeof detail === "string" && detail.includes("승인 대기")) {
          setPendingMessage(detail);
        } else {
          setError(
            typeof detail === "string" && detail.length > 0
              ? detail.replace(/\. 사유:.*$/, ".")
              : `로그인에 실패했습니다. (${caughtError.response?.status ?? "네트워크 오류"})`,
          );
        }
      } else {
        setError("로그인에 실패했습니다. 아이디와 비밀번호를 확인하세요.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="로그인" lead="아이디와 비밀번호를 입력하세요." width={360}>
      <LoginForm onSubmit={handleSubmit} loading={loading} error={error} />
      <AuthLinks
        main={
          <>
            계정이 없으면{" "}
            <a href={signupUrl} className="irms-auth-link">
              회원가입
            </a>
          </>
        }
        sub={
          <>
            {/* 처음 접속해 '안전하지 않음' 경고가 뜨는 사람용 — 로그인 없이 연다 */}
            브라우저에 보안 경고가 뜨면{" "}
            <button type="button" className="irms-auth-sub" onClick={() => setCertOpen(true)}>
              인증서 설치 안내
            </button>
          </>
        }
      />
      <CertGuideModal isOpen={certOpen} onClose={() => setCertOpen(false)} />
      <Modal
        isOpen={pendingMessage !== null}
        onClose={() => setPendingMessage(null)}
        title="승인 대기"
        icon={
          <span style={{ color: theme.colors.primarySoftText, display: "inline-flex" }}>
            <Icon name="clock" size={18} />
          </span>
        }
        maxWidth={400}
      >
        <p style={{ margin: 0, color: theme.colors.textSecondary }}>{pendingMessage}</p>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 24 }}>
          <Button type="button" onClick={() => setPendingMessage(null)}>
            확인
          </Button>
        </div>
      </Modal>
    </AuthShell>
  );
}
