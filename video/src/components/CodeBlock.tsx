import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

interface CodeBlockProps {
  code: string;
  durationFrames: number;
}

const KEYWORDS = new Set([
  "const",
  "let",
  "var",
  "function",
  "return",
  "async",
  "await",
  "if",
  "else",
  "try",
  "catch",
  "import",
  "from",
  "export",
  "require",
  "module",
  "new",
  "true",
  "false",
  "null",
]);

function highlightLine(line: string): React.ReactNode {
  if (line.trim().startsWith("//")) {
    return <span style={{ color: "#64748b", fontStyle: "italic" }}>{line}</span>;
  }

  const tokens = line.split(/(\s+|[()[\]{}.,:;=>+\-*/`'"$])/g).filter(Boolean);
  let inString: string | null = null;

  return tokens.map((tok, idx) => {
    if (inString) {
      if (tok === inString) inString = null;
      return (
        <span key={idx} style={{ color: "#34d399" }}>
          {tok}
        </span>
      );
    }
    if (tok === "'" || tok === '"' || tok === "`") {
      inString = tok;
      return (
        <span key={idx} style={{ color: "#34d399" }}>
          {tok}
        </span>
      );
    }
    if (KEYWORDS.has(tok)) {
      return (
        <span key={idx} style={{ color: "#c084fc", fontWeight: 600 }}>
          {tok}
        </span>
      );
    }
    if (/^\d+$/.test(tok)) {
      return (
        <span key={idx} style={{ color: "#fbbf24" }}>
          {tok}
        </span>
      );
    }
    if (
      tok === "app" ||
      tok === "req" ||
      tok === "res" ||
      tok === "next" ||
      tok === "console" ||
      tok === "process"
    ) {
      return (
        <span key={idx} style={{ color: "#38bdf8" }}>
          {tok}
        </span>
      );
    }
    return (
      <span key={idx} style={{ color: "#e2e8f0" }}>
        {tok}
      </span>
    );
  });
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ code, durationFrames }) => {
  const frame = useCurrentFrame();
  const lines = code.split("\n");

  const activeLineFloat = interpolate(
    frame,
    [30, Math.max(60, durationFrames * 0.65)],
    [0, Math.max(0, lines.length - 1)],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const activeLine = Math.round(activeLineFloat);

  const opacity = interpolate(frame, [0, 18], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        opacity,
        background: "#0b1120",
        border: "1px solid rgba(56, 189, 248, 0.28)",
        borderRadius: 16,
        overflow: "hidden",
        boxShadow: "0 18px 40px rgba(0, 0, 0, 0.45)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 18px",
          background: "rgba(30, 41, 59, 0.75)",
          borderBottom: "1px solid rgba(148, 163, 184, 0.16)",
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#f43f5e",
            }}
          />
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#fbbf24",
            }}
          />
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#34d399",
            }}
          />
        </div>
        <span
          style={{
            fontFamily: "JetBrains Mono, Consolas, monospace",
            fontSize: 14,
            color: "#94a3b8",
          }}
        >
          server.js
        </span>
      </div>

      <div style={{ padding: "18px 20px" }}>
        {lines.map((line, i) => {
          const isActive = i === activeLine;
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "4px 10px",
                borderRadius: 6,
                background: isActive
                  ? "rgba(56, 189, 248, 0.12)"
                  : "transparent",
                borderLeft: isActive
                  ? "3px solid #38bdf8"
                  : "3px solid transparent",
                fontFamily: "JetBrains Mono, Consolas, monospace",
                fontSize: 19,
                lineHeight: 1.55,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              <span
                style={{
                  color: isActive ? "#38bdf8" : "#475569",
                  minWidth: 26,
                  textAlign: "right",
                  userSelect: "none",
                  fontSize: 15,
                }}
              >
                {i + 1}
              </span>
              <span>{highlightLine(line)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
