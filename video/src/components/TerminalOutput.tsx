import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

interface TerminalOutputProps {
  output: string;
  durationFrames: number;
}

export const TerminalOutput: React.FC<TerminalOutputProps> = ({
  output,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const revealStart = Math.floor(durationFrames * 0.48);

  const opacity = interpolate(frame, [revealStart, revealStart + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const translateY = interpolate(
    frame,
    [revealStart, revealStart + 20],
    [16, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const charsToShow = Math.floor(
    interpolate(
      frame,
      [revealStart + 10, revealStart + 45],
      [0, output.length],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }
    )
  );

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${translateY}px)`,
        background: "#020617",
        border: "1px solid rgba(52, 211, 153, 0.32)",
        borderRadius: 14,
        overflow: "hidden",
        boxShadow: "0 14px 32px rgba(0, 0, 0, 0.4)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "8px 16px",
          background: "rgba(15, 23, 42, 0.9)",
          borderBottom: "1px solid rgba(52, 211, 153, 0.2)",
        }}
      >
        <span
          style={{
            fontFamily: "JetBrains Mono, Consolas, monospace",
            fontSize: 14,
            fontWeight: 700,
            color: "#34d399",
          }}
        >
          TERMINAL OUTPUT
        </span>
        <span
          style={{
            fontFamily: "JetBrains Mono, Consolas, monospace",
            fontSize: 13,
            color: "#64748b",
          }}
        >
          node server.js
        </span>
      </div>

      <div
        style={{
          padding: "14px 18px",
          fontFamily: "JetBrains Mono, Consolas, monospace",
          fontSize: 18,
          lineHeight: 1.5,
          color: "#a7f3d0",
          whiteSpace: "pre-wrap",
        }}
      >
        <span style={{ color: "#38bdf8", marginRight: 10 }}>$</span>
        {output.slice(0, charsToShow)}
      </div>
    </div>
  );
};
