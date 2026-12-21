import { type CSSProperties, type FormEvent, Fragment, useCallback, useEffect, useState } from "react";
import { createApiKey, listApiKeys, revealApiKey, revokeApiKey } from "../services/apiKeyService";
import { useFeatures } from "../hooks/useFeatures";
import { useThemeStore } from "../stores/themeStore";
import type { ApiEndpointChoice, ApiKeyItem, ApiKeyLimits, CreateApiKeyResponse } from "../types/apiKey";
import {
  expiryOptionsFor,
  apiBaseUrl,
  formatDate,
  formatUsage,
  openapiDocsUrl,
} from "../utils/apiKeyFormat";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { Chip, StatusBadge } from "./StatusBadge";

/**
 * 내 API 키 관리 모달 — 목록·생성·무효화.
 * 키는 공개 API(/openapi/v1, 사용법은 Swagger /openapi/docs)에서만 쓴다. 쓸 수 있는 API 는 관리자가 정한다.
 * 관리자가 폐기한 키는 "관리자가 폐기" 로 남고, 주인은 목록에서 지우기만 할 수 있다.
 * 키 원문은 BE 가 암호화해 보관하므로 목록의 "복사" 로 언제든 다시 복사할 수 있다 (이 기능 이전에 만든 키 제외).
 * 모달은 언제든 ESC·바깥 클릭·✕ 로 닫힌다.
 * 한도·최대 개수는 BE 응답(limits)으로 표시하고 하드코딩하지 않는다.
 * 무제한 키는 만들 때만 정한다 — 체크는 관리자 앱 기능 openapi_unlimited(시스템 관리자)가 있을 때만 보인다.
 * 만든 뒤에는 바꿀 수 없다(그만 쓰려면 무효화). 실제 차단은 BE(auth-service)가 한다.
 * 쓸 수 있는 API(키 범위)도 만들 때만 고른다 — 고를 수 있는 것(켜져 있고 내 역할 · 팀으로 쓸 수 있는 것)은
 * 목록 응답 endpoints 로 받아 묶음(샘플 · 패턴)별로 보여 준다. 범위 밖 호출은 openapi-service 가 403 key_scope 로 막는다.
 */
export function ApiKeyModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { theme } = useThemeStore();
  const [keys, setKeys] = useState<ApiKeyItem[]>([]);
  const [limits, setLimits] = useState<ApiKeyLimits | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreateApiKeyResponse | null>(null);
  // 방금 복사한 대상 ("new" = 새로 만든 키 패널, 숫자 = 목록의 키 idx) — 잠깐 "복사됨" 표시
  const [copied, setCopied] = useState<number | "new" | null>(null);

  // 생성 폼
  const [name, setName] = useState("");
  const [expiryIdx, setExpiryIdx] = useState(0);
  const [unlimited, setUnlimited] = useState(false);
  const [choices, setChoices] = useState<ApiEndpointChoice[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);

  // 무효화 확인 — 그 줄 아래에 설명과 [무효화] [취소] 를 펼친다 (브라우저 confirm 을 쓰지 않는다)
  const [confirmIdx, setConfirmIdx] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listApiKeys();
      setKeys(res.api_keys);
      setLimits(res.limits);
      setChoices(res.endpoints ?? []);
    } catch {
      setError("키 목록을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setCreated(null);
      setCopied(null);
      setConfirmIdx(null);
      setUnlimited(false);
      setPicked([]);
      void load();
    }
  }, [isOpen, load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const res = await createApiKey({
        name: name.trim(),
        expires_in_days: expiryOptions[expiryIdx].days,
        ...(unlimited ? { unlimited: true } : {}),
        // 고른 순서가 아니라 목록 순서로
        endpoints: choices.map((c) => c.key).filter((k) => picked.includes(k)),
      });
      setCreated(res);
      setCopied(null);
      setName("");
      setUnlimited(false);
      setPicked([]);
      await load();
    } catch (err: unknown) {
      const res = (err as { response?: { status?: number; data?: { detail?: unknown } } }).response;
      const status = res?.status;
      const detail = typeof res?.data?.detail === "string" ? res.data.detail : null;
      await load(); // 목록을 먼저 다시 읽는다 — load 가 오류를 지우므로 문구는 그 뒤에
      setError(
        status === 409
          ? `활성 키는 최대 ${limits?.max_active ?? 5}개입니다. 쓰지 않는 키를 먼저 무효화하세요.`
          : status === 403 && unlimited
            ? "무제한 키는 시스템 관리자만 만들 수 있습니다."
            : status === 400 && detail
              ? detail // 고를 수 없는 API (그사이 관리자가 끄거나 권한이 바뀜) 등 — BE 문구 그대로
              : "키를 만들지 못했습니다.",
      );
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (idx: number) => {
    setError(null);
    try {
      await revokeApiKey(idx);
      setConfirmIdx(null);
      await load();
    } catch {
      setError("키를 무효화하지 못했습니다.");
    }
  };

  const writeClipboard = async (text: string, target: number | "new") => {
    await navigator.clipboard.writeText(text);
    setCopied(target);
    window.setTimeout(() => setCopied((c) => (c === target ? null : c)), 1500);
  };

  const handleCopyNew = async () => {
    if (!created) return;
    try {
      await writeClipboard(created.key, "new");
    } catch {
      setError("클립보드에 복사하지 못했습니다. 키를 직접 선택해 복사하세요.");
    }
  };

  const handleCopyKey = async (idx: number) => {
    setError(null);
    try {
      await writeClipboard(await revealApiKey(idx), idx);
    } catch {
      setError("키를 복사하지 못했습니다.");
    }
  };

  // 언제든 닫힌다. 원문은 목록에서 다시 복사할 수 있으므로 화면 state 에서만 지운다.
  const handleClose = () => {
    setCreated(null);
    setCopied(null);
    setConfirmIdx(null);
    onClose();
  };

  // 관리자가 폐기한 키는 활성 개수에 세지 않는다 (BE 도 revoked=0 만 센다)
  const activeCount = keys.filter((k) => !k.revoked_by_admin).length;
  const atMax = limits !== null && activeCount >= limits.max_active;
  const base = apiBaseUrl();
  const expiryOptions = expiryOptionsFor(limits?.unlimited_allowed ?? false);
  const muted: CSSProperties = { color: theme.colors.textMuted, fontSize: theme.fontSize.sm };
  const cell: CSSProperties = {
    height: "40px",
    padding: "0 10px",
    borderBottom: `1px solid ${theme.colors.border}`,
    fontSize: theme.fontSize.sm,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    boxSizing: "border-box",
  };
  const num: CSSProperties = { textAlign: "right", fontVariantNumeric: "tabular-nums" };
  const mono: CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" };
  const field: CSSProperties = {
    height: "36px",
    padding: "0 10px",
    border: `1px solid ${theme.colors.border}`,
    borderRadius: theme.radius.md,
    background: theme.colors.surface,
    color: theme.colors.text,
    fontSize: theme.fontSize.base,
    fontFamily: theme.fontFamily,
    boxSizing: "border-box",
    width: "100%",
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="API 키 관리" maxWidth={840}>
      <p style={{ ...muted, margin: "0 0 4px" }}>
        키는 공개 API 에서 씁니다.{" "}
        <a href={openapiDocsUrl(base)} target="_blank" rel="noreferrer" style={{ color: theme.colors.primary }}>
          사용법 문서(Swagger)
        </a>
      </p>
      {limits && (
        <p style={{ ...muted, margin: "0 0 12px" }}>
          키 1개당 분당 {limits.per_minute.toLocaleString("ko-KR")}회 · 일{" "}
          {limits.per_day.toLocaleString("ko-KR")}회 ·{" "}
          {limits.search_max_results === null
            ? "검색 꺼짐"
            : `검색 한 번에 최대 ${limits.search_max_results.toLocaleString("ko-KR")}건`}
        </p>
      )}

      {created && (
        <div
          style={{
            background: theme.colors.surfaceMuted,
            border: `1px solid ${theme.colors.border}`,
            borderRadius: theme.radius.sm,
            padding: "12px",
            marginBottom: "16px",
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: "6px", color: theme.colors.text }}>
            새 키 "{created.name}" 가 만들어졌습니다
          </div>
          <div style={{ ...muted, marginBottom: "8px" }}>
            아래 목록의 "복사" 로 언제든 다시 복사할 수 있습니다.
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <code
              style={{
                ...mono,
                flex: 1,
                padding: "8px",
                background: theme.colors.surface,
                border: `1px solid ${theme.colors.border}`,
                borderRadius: theme.radius.sm,
                overflowX: "auto",
                color: theme.colors.text,
              }}
            >
              {created.key}
            </code>
            <Button type="button" onClick={() => void handleCopyNew()}>
              {copied === "new" ? "복사됨" : "복사"}
            </Button>
          </div>
          <p style={{ ...muted, margin: "8px 0 0" }}>
            Swagger 오른쪽 위 <b>Authorize</b> 에 이 키를 넣으면 문서 화면에서 바로 실행해 볼 수 있습니다.{" "}
            <a href={openapiDocsUrl(base)} target="_blank" rel="noreferrer" style={{ color: theme.colors.primary }}>
              Swagger 열기
            </a>
          </p>
          <Button
            type="button"
            variant="secondary"
            style={{ marginTop: "8px" }}
            onClick={() => setCreated(null)}
          >
            안내 닫기
          </Button>
        </div>
      )}

      <div style={{ overflowX: "auto", marginBottom: "16px", border: `1px solid ${theme.colors.border}`, borderRadius: theme.radius.md }}>
        <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed", color: theme.colors.text }}>
          <colgroup>
            <col />
            <col style={{ width: "128px" }} />
            <col style={{ width: "122px" }} />
            <col style={{ width: "92px" }} />
            <col style={{ width: "100px" }} />
            <col style={{ width: "150px" }} />
          </colgroup>
          <thead>
            <tr>
              {["이름", "키", "만료", "오늘 사용량", "마지막 사용", ""].map((h, i) => (
                <th
                  key={i}
                  style={{
                    ...cell,
                    height: "36px",
                    ...(i === 3 ? num : { textAlign: "left" }),
                    background: theme.colors.tableHead,
                    color: theme.colors.textSecondary,
                    fontWeight: 600,
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} style={{ ...cell, ...muted }}>불러오는 중…</td>
              </tr>
            )}
            {!loading && keys.length === 0 && (
              <tr>
                <td colSpan={6} style={{ ...cell, ...muted }}>아직 만든 키가 없습니다.</td>
              </tr>
            )}
            {!loading &&
              keys.map((k) => (
                <Fragment key={k.idx}>
                <tr>
                  <td style={{ ...cell, height: "52px" }} title={`${k.name}\n쓸 수 있는 API: ${scopeText(k)}`}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", maxWidth: "100%" }}>
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{k.name}</span>
                      {k.unlimited && <Chip>무제한</Chip>}
                    </span>
                    <span
                      data-scope
                      style={{
                        display: "block",
                        marginTop: "2px",
                        fontSize: "12px",
                        color: theme.colors.textMuted,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {scopeText(k)}
                    </span>
                  </td>
                  <td style={{ ...cell, ...mono }} title={`${k.key_prefix}…`}>{k.key_prefix}…</td>
                  <td style={cell}>
                    {k.revoked_by_admin ? (
                      <StatusBadge tone="danger">관리자가 폐기</StatusBadge>
                    ) : (
                      formatDate(k.expires_at, "무기한")
                    )}
                  </td>
                  <td style={{ ...cell, ...num }}>
                    {k.unlimited
                      ? k.usage_today.toLocaleString("ko-KR")
                      : limits
                        ? formatUsage(k.usage_today, limits.per_day)
                        : k.usage_today}
                  </td>
                  <td style={{ ...cell, color: theme.colors.textSecondary }}>{formatDate(k.last_used_at)}</td>
                  <td style={{ ...cell, textAlign: "right" }}>
                    <div style={{ display: "inline-flex", gap: "6px" }}>
                      {k.copyable && !k.revoked_by_admin && (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => void handleCopyKey(k.idx)}
                          title="키 전문을 클립보드에 복사"
                        >
                          {copied === k.idx ? "복사됨" : "복사"}
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          k.revoked_by_admin
                            ? void handleRevoke(k.idx)
                            : setConfirmIdx(confirmIdx === k.idx ? null : k.idx)
                        }
                      >
                        {k.revoked_by_admin ? "목록에서 지우기" : "무효화"}
                      </Button>
                    </div>
                  </td>
                </tr>
                {confirmIdx === k.idx && (
                  <tr>
                    <td colSpan={6} style={{ ...cell, height: "auto", padding: "8px 10px", whiteSpace: "normal", background: theme.colors.surfaceMuted }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <span style={{ flex: 1, color: theme.colors.text }}>
                          "{k.name}" 키를 무효화하면 이 키로 호출하는 프로그램이 바로 막히고, 되돌릴 수 없습니다.
                        </span>
                        <Button type="button" variant="secondary" size="sm" onClick={() => setConfirmIdx(null)} autoFocus>
                          취소
                        </Button>
                        <Button type="button" variant="danger" size="sm" onClick={() => void handleRevoke(k.idx)}>
                          무효화
                        </Button>
                      </div>
                    </td>
                  </tr>
                )}
                </Fragment>
              ))}
          </tbody>
        </table>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            padding: "10px 12px",
            marginBottom: "12px",
            borderRadius: theme.radius.md,
            border: `1px solid ${theme.colors.dangerSoftBorder}`,
            background: theme.colors.dangerSoft,
            color: theme.colors.dangerSoftText,
            fontSize: theme.fontSize.base,
          }}
        >
          {error}
        </div>
      )}
      <form onSubmit={handleCreate} style={{ display: "flex", gap: "8px", alignItems: "flex-end", flexWrap: "wrap" }}>
        <label style={{ flex: "1 1 240px", display: "flex", flexDirection: "column", gap: "4px", fontSize: theme.fontSize.sm, color: theme.colors.textSecondary }}>
          새 키 이름
          <input
            value={name}
            maxLength={100}
            placeholder="예: 샘플 수집 스크립트"
            onChange={(e) => setName(e.target.value)}
            disabled={atMax}
            required
            style={field}
          />
        </label>
        <label style={{ flex: "0 0 120px", display: "flex", flexDirection: "column", gap: "4px", fontSize: theme.fontSize.sm, color: theme.colors.textSecondary }}>
          만료
          <select value={expiryIdx} onChange={(e) => setExpiryIdx(Number(e.target.value))} disabled={atMax} style={field}>
            {expiryOptions.map((o, i) => (
              <option key={o.label} value={i}>{o.label}</option>
            ))}
          </select>
        </label>
        <Button type="submit" disabled={atMax || creating || !name.trim() || picked.length === 0} style={{ height: "36px" }}>
          만들기
        </Button>
        <ScopePicker choices={choices} picked={picked} onChange={setPicked} disabled={atMax} loading={loading} />
        <UnlimitedCheck checked={unlimited} onChange={setUnlimited} disabled={atMax} />
      </form>
      {!atMax && (
        <p style={{ ...muted, margin: "6px 0 0" }}>
          이름과 쓸 수 있는 API 를 하나 이상 고르면 만들기가 켜집니다. 쓸 수 있는 API 는 만든 뒤 바꿀 수 없습니다(바꾸려면 새 키를 만들고 옛 키는 무효화). 만든 키는 목록의 "복사" 로 언제든 다시 복사합니다.
        </p>
      )}
      {atMax && (
        <p style={{ ...muted, margin: "0 0 8px" }}>
          활성 키가 {limits?.max_active}개입니다. 새로 만들려면 쓰지 않는 키를 무효화하세요.
        </p>
      )}
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "20px" }}>
        <Button type="button" variant="secondary" onClick={handleClose}>
          닫기
        </Button>
      </div>
    </Modal>
  );
}

/** 키 목록 둘째 줄 — 그 키로 부를 수 있는 API */
function scopeText(k: ApiKeyItem): string {
  if (k.endpoints_all) return "전체 API";
  const names = k.endpoints ?? [];
  return names.length ? names.join(" · ") : "쓸 수 있는 API 없음";
}

/**
 * 새 키 "쓸 수 있는 API" — 묶음(샘플 · 패턴)별 한 줄, 묶음마다 "전체".
 * 보이는 것은 BE 가 거른 것(켜져 있고 내 역할 · 팀으로 쓸 수 있는 것)뿐이다.
 */
function ScopePicker({
  choices,
  picked,
  onChange,
  disabled,
  loading,
}: {
  choices: ApiEndpointChoice[];
  picked: string[];
  onChange: (keys: string[]) => void;
  disabled: boolean;
  loading: boolean;
}) {
  const { theme } = useThemeStore();
  const groups: { name: string; items: ApiEndpointChoice[] }[] = [];
  for (const c of choices) {
    const g = groups.find((x) => x.name === c.group);
    if (g) g.items.push(c);
    else groups.push({ name: c.group, items: [c] });
  }
  const toggle = (keys: string[], on: boolean) =>
    onChange(on ? [...picked, ...keys.filter((k) => !picked.includes(k))] : picked.filter((k) => !keys.includes(k)));
  const label: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    fontSize: theme.fontSize.sm,
    color: theme.colors.text,
    cursor: disabled ? "default" : "pointer",
    whiteSpace: "nowrap",
  };
  return (
    <fieldset
      aria-label="쓸 수 있는 API"
      disabled={disabled}
      style={{ flexBasis: "100%", margin: "4px 0 0", padding: 0, minWidth: 0, border: `1px solid ${theme.colors.border}`, borderRadius: theme.radius.md }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          height: "36px",
          padding: "0 12px",
          background: theme.colors.tableHead,
          borderBottom: groups.length ? `1px solid ${theme.colors.border}` : "none",
          fontSize: theme.fontSize.sm,
          fontWeight: 600,
          color: theme.colors.textSecondary,
        }}
      >
        쓸 수 있는 API
        <span style={{ flex: 1 }} />
        <span style={{ fontWeight: 400, color: theme.colors.textMuted }}>
          {picked.length ? `${picked.length}개 고름` : "하나 이상 고르세요"}
        </span>
      </div>
      {!loading && groups.length === 0 && (
        <p style={{ margin: 0, padding: "10px 12px", fontSize: theme.fontSize.sm, color: theme.colors.textMuted }}>
          지금 내 권한으로 쓸 수 있는 공개 API 가 없습니다.
        </p>
      )}
      {groups.map((g, i) => {
        const keys = g.items.map((c) => c.key);
        const all = keys.every((k) => picked.includes(k));
        const some = !all && keys.some((k) => picked.includes(k));
        return (
          <div
            key={g.name}
            role="group"
            aria-label={g.name}
            style={{
              display: "grid",
              gridTemplateColumns: "72px 1fr",
              alignItems: "center",
              minHeight: "44px",
              padding: "6px 12px",
              borderTop: i ? `1px solid ${theme.colors.border}` : "none",
            }}
          >
            <b style={{ fontSize: theme.fontSize.sm, fontWeight: 600, color: theme.colors.text }}>{g.name}</b>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 20px" }}>
              <label style={{ ...label, color: theme.colors.textMuted }}>
                <input
                  type="checkbox"
                  aria-label={`${g.name} 전체`}
                  checked={all}
                  ref={(el) => {
                    if (el) el.indeterminate = some;
                  }}
                  onChange={(e) => toggle(keys, e.target.checked)}
                />
                전체
              </label>
              {g.items.map((c) => (
                <label key={c.key} style={label}>
                  <input type="checkbox" checked={picked.includes(c.key)} onChange={(e) => toggle([c.key], e.target.checked)} />
                  {c.name}
                </label>
              ))}
            </div>
          </div>
        );
      })}
    </fieldset>
  );
}

const UNLIMITED_HELP =
  "분당 · 하루 한도를 세지 않습니다. 만든 뒤에는 바꿀 수 없습니다(그만 쓰려면 폐기). 호출은 사용 로그에 그대로 남습니다.";

/**
 * 새 키 "무제한" 체크 — 관리자 앱 기능 openapi_unlimited(시스템 관리자)가 있을 때만 보인다 (역할로 직접 분기하지 않는다).
 * 모달이 열렸을 때만 그려지므로 기능 목록(/admin)도 그때 한 번 불러온다.
 */
function UnlimitedCheck({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled: boolean;
}) {
  const { theme } = useThemeStore();
  const { can } = useFeatures("/admin");
  if (!can("openapi_unlimited")) return null;
  return (
    <div
      style={{
        flexBasis: "100%",
        marginTop: "4px",
        padding: "10px 12px",
        border: `1px solid ${theme.colors.primary}66`,
        background: `${theme.colors.primary}14`,
        borderRadius: theme.radius.sm,
      }}
    >
      <label
        style={{
          display: "flex",
          gap: "8px",
          alignItems: "center",
          fontWeight: 600,
          color: theme.colors.text,
          fontSize: theme.fontSize.base,
          cursor: disabled ? "default" : "pointer",
        }}
      >
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        무제한
        <span
          style={{
            fontSize: theme.fontSize.sm,
            fontWeight: 600,
            padding: "1px 8px",
            borderRadius: "4px",
            color: theme.colors.warning,
            backgroundColor: `${theme.colors.warning}1f`,
          }}
        >
          시스템 관리자만
        </span>
      </label>
      <p style={{ margin: "4px 0 0 24px", fontSize: theme.fontSize.sm, color: theme.colors.textMuted, lineHeight: 1.5 }}>
        {UNLIMITED_HELP}
      </p>
    </div>
  );
}
