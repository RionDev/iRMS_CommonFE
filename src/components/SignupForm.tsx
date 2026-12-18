import type { FormEvent } from "react";
import { useState } from "react";
import { useThemeStore } from "../stores/themeStore";
import {
  Role,
  SIGNUP_ROLE_OPTIONS,
  Team,
  TEAM_OPTIONS,
  type RoleType,
  type TeamType,
} from "../types/constants";
import { AuthError } from "./AuthShell";
import { Button } from "./Button";
import { Input } from "./Input";

interface SignupFormProps {
  onSubmit: (data: {
    id: string;
    name: string;
    password: string;
    password_confirm: string;
    role: RoleType;
    team: TeamType | null;
  }) => void;
  loading?: boolean;
  error?: string | null;
}

export function SignupForm({ onSubmit, loading = false, error }: SignupFormProps) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  const [id, setId] = useState("");
  const [idError, setIdError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [role, setRole] = useState<RoleType>(Role.MEMBER);
  const [team, setTeam] = useState<TeamType | null>(Team.ENGINE);
  const guest = role === Role.GUEST;

  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const normalizedId = id.trim();
    if (!isValidEmail(normalizedId)) {
      setIdError("이메일 주소 형식이 올바르지 않습니다.");
      return;
    }
    setIdError(null);
    onSubmit({
      id: normalizedId,
      name,
      password,
      password_confirm: passwordConfirm,
      role,
      team: guest ? null : team,
    });
  };

  const handleRoleChange = (value: RoleType) => {
    setRole(value);
    if (value === Role.GUEST) setTeam(null);
    else if (team === null) setTeam(Team.ENGINE);
  };

  const labelStyle = {
    display: "block",
    marginBottom: "4px",
    fontSize: theme.fontSize.sm,
    fontWeight: 600,
    color: c.textSecondary,
  } as const;

  return (
    <form onSubmit={handleSubmit}>
      {error && <AuthError>{error}</AuthError>}
      <Input
        label="아이디 (이메일)"
        type="email"
        value={id}
        onChange={(e) => {
          setId(e.target.value);
          if (idError) setIdError(null);
        }}
        placeholder="이메일"
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        error={idError ?? undefined}
        required
      />
      <Input
        label="이름"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="이름"
        autoComplete="name"
        required
      />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <Input
          label="비밀번호"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="비밀번호"
          autoComplete="new-password"
          required
        />
        <Input
          label="비밀번호 확인"
          type="password"
          value={passwordConfirm}
          onChange={(e) => setPasswordConfirm(e.target.value)}
          placeholder="한 번 더"
          autoComplete="new-password"
          required
        />
      </div>
      <div style={{ marginBottom: "12px" }}>
        <span id="signup-role-label" style={labelStyle}>
          역할
        </span>
        <div role="group" aria-labelledby="signup-role-label" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
          {SIGNUP_ROLE_OPTIONS.map((opt) => {
            const on = role === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={on}
                onClick={() => handleRoleChange(opt.value)}
                className={on ? undefined : "irms-btn-secondary"}
                style={{
                  height: "36px",
                  padding: "0 12px",
                  textAlign: "left",
                  borderRadius: theme.radius.md,
                  border: `1px solid ${on ? c.primarySoftBorder : c.border}`,
                  background: on ? c.primarySoft : c.surface,
                  color: on ? c.primarySoftText : c.text,
                  fontSize: theme.fontSize.base,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
      <div style={{ marginBottom: "12px" }}>
        <label htmlFor="signup-team" style={labelStyle}>
          소속 팀
        </label>
        <select
          id="signup-team"
          value={team ?? ""}
          onChange={(e) => setTeam(e.target.value as TeamType)}
          disabled={guest}
          style={{
            width: "100%",
            height: "36px",
            padding: "0 8px",
            border: `1px solid ${c.borderStrong}`,
            borderRadius: theme.radius.md,
            fontSize: theme.fontSize.base,
            boxSizing: "border-box",
            background: guest ? c.tableHead : c.surface,
            color: guest ? c.textMuted : c.text,
            cursor: guest ? "not-allowed" : undefined,
          }}
        >
          {guest && <option value="">선택 안 함</option>}
          {TEAM_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {guest && (
          <span style={{ display: "block", marginTop: "4px", fontSize: theme.fontSize.sm, color: c.textMuted }}>
            게스트는 팀을 고르지 않습니다.
          </span>
        )}
      </div>
      <Button type="submit" busy={loading} busyLabel="신청하는 중…" style={{ width: "100%", height: 36, marginTop: 4 }}>
        가입 신청
      </Button>
    </form>
  );
}
