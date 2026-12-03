import { type ReactNode, useState } from "react";
import { useThemeStore } from "../stores/themeStore";

/** 헤더(primary 배경) 아이콘 버튼 — 앱 런처·알림 벨 등. hover 시 아래에 툴팁 */
export function HeaderIconButton({
  onClick,
  tooltip,
  children,
}: {
  onClick: () => void;
  tooltip: string;
  children: ReactNode;
}) {
  const { theme } = useThemeStore();
  const [hover, setHover] = useState(false);

  return (
    <div
      style={{ position: "relative", display: "inline-flex" }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <button
        onClick={onClick}
        aria-label={tooltip}
        style={{
          background: hover ? "rgba(255,255,255,0.15)" : "none",
          border: "none",
          color: theme.colors.primaryText,
          cursor: "pointer",
          padding: "6px",
          display: "flex",
          alignItems: "center",
          borderRadius: theme.radius.sm,
          transition: "background 0.15s",
        }}
      >
        {children}
      </button>
      {hover && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            left: "50%",
            transform: "translateX(-50%)",
            background: "rgba(0,0,0,0.75)",
            color: "#fff",
            fontSize: theme.fontSize.sm,
            padding: "4px 10px",
            borderRadius: theme.radius.sm,
            whiteSpace: "nowrap",
            pointerEvents: "none",
          }}
        >
          {tooltip}
        </div>
      )}
    </div>
  );
}
