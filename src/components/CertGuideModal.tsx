import { type CSSProperties, type ReactNode, useState } from "react";
import { useThemeStore } from "../stores/themeStore";
import { Button } from "./Button";
import { Modal } from "./Modal";

/**
 * 사내 CA 인증서 받기 · OS별 설치 안내 모달 (사용자 요청 2026-12-10 — 별도 페이지가 아니라 API 키 창처럼).
 * 프로필 메뉴 '인증서 설치' 와 로그인 화면 링크가 연다 (로그인 없이도 열린다).
 * 인증서 파일은 포털 빌드의 정적 파일 /ca/irms-ca.crt (apps/portal/public/ca). 인증서를 바꾸면 그 파일과 아래 지문 · 기간을 같이 고친다.
 */
export const CA_CERT_URL = "/ca/irms-ca.crt";
const CA_NAME = "INCA Internal CA";
const CA_PERIOD = "2026-07-15 ~ 2036-07-12";
const CA_SHA256 = "C0:EF:F0:E0:DE:32:A4:06:15:C7:C9:CE:46:F3:B3:8B:D9:5F:00:05:7C:A9:28:1E:AA:E9:86:13:29:75:A5:03";
const CA_SHA1 = "47:AF:C8:99:01:5D:53:59:87:EB:9E:92:4B:11:7B:DF:4F:B3:24:A1";

type Os = "win" | "mac" | "linux";

interface Block {
  title: string;
  steps?: ReactNode[];
  cmd?: string;
  note?: ReactNode;
}

const OS_LABEL: Record<Os, string> = { win: "Windows", mac: "macOS", linux: "Linux" };

const GUIDE: Record<Os, Block[]> = {
  win: [
    {
      title: "마우스로",
      steps: [
        <>받은 <code>irms-ca.crt</code> 를 더블 클릭 → <b>인증서 설치</b></>,
        <>저장소 위치: <b>로컬 컴퓨터</b> (관리자 권한이 없으면 '현재 사용자')</>,
        <><b>모든 인증서를 다음 저장소에 저장</b> → 찾아보기 → <b>신뢰할 수 있는 루트 인증 기관</b></>,
        <>마침 → 브라우저를 모두 닫았다가 다시 엽니다</>,
      ],
    },
    {
      title: "명령으로 (관리자 권한 명령 프롬프트)",
      cmd: "certutil -addstore -f Root %USERPROFILE%\\Downloads\\irms-ca.crt",
      note: <>관리자 권한이 없으면 내 계정에만: <code>certutil -user -addstore Root …</code></>,
    },
    { title: "지문 확인 (SHA-1)", cmd: 'certutil -dump %USERPROFILE%\\Downloads\\irms-ca.crt | findstr "sha1"' },
  ],
  mac: [
    {
      title: "마우스로",
      steps: [
        <>받은 <code>irms-ca.crt</code> 를 더블 클릭 → 키체인 <b>시스템</b> 에 추가 (암호 입력)</>,
        <>키체인 접근에서 <b>{CA_NAME}</b> 더블 클릭 → <b>신뢰</b> → '이 인증서 사용 시' 를 <b>항상 신뢰</b></>,
        <>창을 닫으며 암호 입력 → 브라우저를 다시 엽니다</>,
      ],
    },
    { title: "명령으로 (터미널)", cmd: "sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain ~/Downloads/irms-ca.crt" },
    { title: "지문 확인 (SHA-256)", cmd: "openssl x509 -in ~/Downloads/irms-ca.crt -noout -fingerprint -sha256" },
  ],
  linux: [
    { title: "Ubuntu · Debian", cmd: "sudo cp irms-ca.crt /usr/local/share/ca-certificates/irms-ca.crt && sudo update-ca-certificates" },
    {
      title: "Rocky · RHEL · CentOS",
      cmd: "sudo cp irms-ca.crt /etc/pki/ca-trust/source/anchors/irms-ca.crt && sudo update-ca-trust",
      note: "여기까지 하면 curl · wget · Python · git 같은 명령이 iRMS 를 믿습니다.",
    },
    {
      title: "Chrome · Chromium — Linux 는 따로 넣어야 합니다",
      cmd: 'certutil -d sql:$HOME/.pki/nssdb -A -t "C,," -n "INCA Internal CA" -i irms-ca.crt',
      note: <>certutil 이 없으면 <code>sudo apt install libnss3-tools</code> (Rocky · RHEL: <code>nss-tools</code>). 그 뒤 Chrome 을 다시 엽니다.</>,
    },
    { title: "지문 확인 (SHA-256)", cmd: "openssl x509 -in irms-ca.crt -noout -fingerprint -sha256" },
  ],
};

function detectOs(): Os {
  const ua = typeof navigator === "undefined" ? "" : navigator.userAgent;
  if (/Mac OS X|Macintosh/.test(ua)) return "mac";
  if (/Linux|X11/.test(ua) && !/Android/.test(ua)) return "linux";
  return "win";
}

export function CertGuideModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  const [os, setOs] = useState<Os>(detectOs);
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      window.setTimeout(() => setCopied((v) => (v === text ? null : v)), 1500);
    } catch {
      /* http 등에서 막히면 직접 선택해 복사 */
    }
  };

  const mono: CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: theme.fontSize.sm };
  const muted: CSSProperties = { color: c.textMuted, fontSize: theme.fontSize.sm, margin: "4px 0 0" };
  const h: CSSProperties = { fontWeight: 700, color: c.text, margin: "14px 0 6px", fontSize: theme.fontSize.base };

  const Cmd = ({ text }: { text: string }) => (
    <div style={{ display: "flex", gap: "8px", alignItems: "stretch" }}>
      <code
        style={{
          ...mono,
          flex: 1,
          minWidth: 0,
          padding: "8px 10px",
          background: c.surfaceMuted,
          border: `1px solid ${c.border}`,
          borderRadius: theme.radius.sm,
          whiteSpace: "pre-wrap",
          wordBreak: "break-all",
          color: c.text,
        }}
      >
        {text}
      </code>
      <Button type="button" variant="secondary" onClick={() => void copy(text)} style={{ padding: "0 12px", whiteSpace: "nowrap", alignSelf: "flex-start" }}>
        {copied === text ? "복사됨" : "복사"}
      </Button>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="인증서 설치" maxWidth={720}>
      <div style={{ color: c.text, fontSize: theme.fontSize.base, lineHeight: 1.6 }}>
        <p style={{ margin: 0, color: c.textMuted }}>
          iRMS 는 사내 인증서({CA_NAME})로 HTTPS 를 씁니다. PC 에 한 번 설치하면 '안전하지 않음' 경고 없이 접속합니다.
        </p>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", margin: "12px 0 8px", flexWrap: "wrap" }}>
          <a
            href={CA_CERT_URL}
            download="irms-ca.crt"
            style={{
              background: c.primary,
              color: "#fff",
              textDecoration: "none",
              padding: "8px 16px",
              borderRadius: theme.radius.sm,
              fontWeight: 600,
            }}
          >
            인증서 받기 (irms-ca.crt)
          </a>
          <span style={{ color: c.textMuted, fontSize: theme.fontSize.sm }}>
            {CA_NAME} · {CA_PERIOD}
          </span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "max-content 1fr", gap: "2px 12px", fontSize: theme.fontSize.sm }}>
          <span style={{ color: c.textMuted }}>SHA-256 지문</span>
          <span style={{ ...mono, wordBreak: "break-all" }}>{CA_SHA256}</span>
          <span style={{ color: c.textMuted }}>SHA-1 지문</span>
          <span style={{ ...mono, wordBreak: "break-all" }}>{CA_SHA1}</span>
        </div>
        <p style={muted}>설치 전에 받은 파일의 지문이 위와 같은지 확인하세요. 다르면 설치하지 말고 관리자에게 알려 주세요.</p>

        <div role="tablist" style={{ display: "flex", gap: "4px", borderBottom: `1px solid ${c.border}`, margin: "16px 0 4px" }}>
          {(Object.keys(OS_LABEL) as Os[]).map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={os === k}
              onClick={() => setOs(k)}
              style={{
                background: "none",
                border: "none",
                borderBottom: `2px solid ${os === k ? c.primary : "transparent"}`,
                color: os === k ? c.primary : c.textMuted,
                padding: "8px 14px",
                fontWeight: 600,
                fontSize: theme.fontSize.base,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              {OS_LABEL[k]}
            </button>
          ))}
        </div>

        <div role="tabpanel">
          {GUIDE[os].map((b) => (
            <div key={b.title}>
              <div style={h}>{b.title}</div>
              {b.steps && (
                <ol style={{ margin: 0, paddingLeft: "20px" }}>
                  {b.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              )}
              {b.cmd && <Cmd text={b.cmd} />}
              {b.note && <p style={muted}>{b.note}</p>}
            </div>
          ))}
        </div>

        <div style={{ ...h, marginTop: "20px" }}>Firefox (모든 OS)</div>
        <p style={{ margin: 0 }}>
          Firefox 는 자기 저장소를 씁니다. 설정 → 개인 정보 및 보안 → 인증서 → <b>인증서 보기</b> → <b>인증 기관</b> → <b>가져오기</b> →
          '이 인증 기관이 웹 사이트를 식별하도록 신뢰' 체크.
        </p>
        <div style={h}>공개 API 를 스크립트로 쓸 때</div>
        <p style={{ margin: "0 0 6px" }}>OS 에 설치했으면 대부분 그대로 됩니다. 안 되면 인증서 경로를 직접 알려 줍니다.</p>
        <Cmd text="export REQUESTS_CA_BUNDLE=/경로/irms-ca.crt   # Python requests" />
        <div style={{ height: "6px" }} />
        <Cmd text="export NODE_EXTRA_CA_CERTS=/경로/irms-ca.crt   # Node.js" />
        <p style={muted}>
          Windows 는 <code>export</code> 대신 <code>set</code>(명령 프롬프트) 또는 <code>$env:이름="값"</code>(PowerShell).
        </p>
      </div>
    </Modal>
  );
}
