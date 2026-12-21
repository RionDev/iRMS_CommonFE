import type { CSSProperties } from "react";
import { useThemeStore } from "../stores/themeStore";
import type { ApiEndpointChoice } from "../types/apiKey";
import { Chip } from "./StatusBadge";

/**
 * 공개 API 키 "쓸 수 있는 API" 고르기 — 묶음(샘플 · 패턴)별 한 줄, 묶음마다 "전체"(일부만 고르면 반쯤 체크).
 * 프로필 API 키 창(새 키)과 관리자 앱 API 관리 키 탭(범위 바꾸기)이 쓴다. 보이는 것은 BE 가 내려 준 choices 뿐이고,
 * choice.note(예: "꺼짐", "권한 밖")가 있으면 이름 뒤 회색 꼬리표로 붙인다.
 */
export function ApiScopePicker({
  choices,
  picked,
  onChange,
  disabled = false,
  loading = false,
  emptyText = "지금 내 권한으로 쓸 수 있는 공개 API 가 없습니다.",
  style,
}: {
  choices: ApiEndpointChoice[];
  picked: string[];
  onChange: (keys: string[]) => void;
  disabled?: boolean;
  loading?: boolean;
  emptyText?: string;
  style?: CSSProperties;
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
      style={{ margin: 0, padding: 0, minWidth: 0, border: `1px solid ${theme.colors.border}`, borderRadius: theme.radius.md, ...style }}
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
          {emptyText}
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
                  {c.note && <Chip>{c.note}</Chip>}
                </label>
              ))}
            </div>
          </div>
        );
      })}
    </fieldset>
  );
}
