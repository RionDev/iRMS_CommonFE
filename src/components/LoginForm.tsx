import type { FormEvent } from "react";
import { useState } from "react";
import { AuthError } from "./AuthShell";
import { Button } from "./Button";
import { Input } from "./Input";

interface LoginFormProps {
  onSubmit: (id: string, password: string) => void;
  loading?: boolean;
  error?: string | null;
}

export function LoginForm({ onSubmit, loading = false, error }: LoginFormProps) {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(id, password);
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <AuthError>{error}</AuthError>}
      <Input
        label="아이디"
        type="text"
        value={id}
        onChange={(e) => setId(e.target.value)}
        placeholder="이메일"
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        invalid={!!error}
        required
      />
      <Input
        label="비밀번호"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="비밀번호"
        autoComplete="current-password"
        invalid={!!error}
        required
      />
      <Button type="submit" busy={loading} busyLabel="로그인하는 중…" style={{ width: "100%", height: 36, marginTop: 4 }}>
        로그인
      </Button>
    </form>
  );
}
