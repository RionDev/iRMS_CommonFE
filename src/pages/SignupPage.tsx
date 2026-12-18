import { useEffect, useState } from "react";
import { AuthLinks, AuthShell } from "../components/AuthShell";
import { Button } from "../components/Button";
import { Icon } from "../components/Icon";
import { Modal } from "../components/Modal";
import { SignupForm } from "../components/SignupForm";
import { signup } from "../services/signupService";
import { useThemeStore } from "../stores/themeStore";
import type { RoleType, TeamType } from "../types/constants";

interface SignupPageProps {
  loginUrl?: string;
}

export function SignupPage({ loginUrl = "/login" }: SignupPageProps) {
  const { theme } = useThemeStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    document.title = "회원가입 · iRMS";
  }, []);

  const handleSubmit = async (data: {
    id: string;
    name: string;
    password: string;
    password_confirm: string;
    role: RoleType;
    team: TeamType | null;
  }) => {
    if (data.password !== data.password_confirm) {
      setError("비밀번호가 일치하지 않습니다.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const normalizedId = data.id
        .trim()
        .replace(/[​-‍﻿]/g, "")
        .replace(/\s+/g, "");
      await signup({ ...data, id: normalizedId });
      setDone(true);
    } catch {
      // interceptor가 alert 처리
    } finally {
      setLoading(false);
    }
  };

  const goLogin = () => {
    setDone(false);
    window.location.href = loginUrl;
  };

  return (
    <AuthShell title="회원가입" lead="가입을 신청하면 관리자가 승인합니다." width={420}>
      <SignupForm onSubmit={handleSubmit} loading={loading} error={error} />
      <AuthLinks
        main={
          <>
            이미 계정이 있으면{" "}
            <a href={loginUrl} className="irms-auth-link">
              로그인
            </a>
          </>
        }
        sub="가입 신청 뒤 관리자가 승인하면 로그인할 수 있습니다."
      />
      <Modal
        isOpen={done}
        onClose={goLogin}
        title="가입 신청 완료"
        icon={
          <span style={{ color: theme.colors.success, display: "inline-flex" }}>
            <Icon name="checkCircle" size={18} />
          </span>
        }
        maxWidth={400}
        staticBackdrop
      >
        <p style={{ margin: 0, color: theme.colors.textSecondary }}>
          관리자가 승인하면 로그인할 수 있습니다. 승인되면 다시 로그인 화면에서 들어오세요.
        </p>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 24 }}>
          <Button type="button" onClick={goLogin}>
            로그인 화면으로
          </Button>
        </div>
      </Modal>
    </AuthShell>
  );
}
