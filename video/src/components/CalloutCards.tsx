import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

interface CalloutCardsProps {
  keyTakeaways: string[];
  commonMistake: string;
}

export const CalloutCards: React.FC<CalloutCardsProps> = ({
  keyTakeaways,
  commonMistake,
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [15, 35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ opacity, display: "flex", flexDirection: "column", gap: 14 }}>
      <div
        style={{
          background: "rgba(15, 23, 42, 0.85)",
          border: "1px solid rgba(56, 189, 248, 0.28)",
          borderRadius: 14,
          padding: "16px 20px",
        }}
      >
        <div
          style={{
            fontFamily: "JetBrains Mono, Consolas, monospace",
            fontSize: 14,
            fontWeight: 700,
            color: "#38bdf8",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            marginBottom: 10,
          }}
        >
          Key Takeaways
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {keyTakeaways.slice(0, 3).map((item, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
                fontFamily: "Inter, system-ui, sans-serif",
                fontSize: 17,
                lineHeight: 1.4,
                color: "#e2e8f0",
              }}
            >
              <span style={{ color: "#34d399", fontWeight: 700 }}>•</span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          background: "rgba(127, 29, 29, 0.22)",
          border: "1px solid rgba(244, 63, 94, 0.4)",
          borderRadius: 14,
          padding: "14px 20px",
        }}
      >
        <div
          style={{
            fontFamily: "JetBrains Mono, Consolas, monospace",
            fontSize: 14,
            fontWeight: 700,
            color: "#fb7185",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            marginBottom: 6,
          }}
        >
          Common Mistake
        </div>
        <div
          style={{
            fontFamily: "Inter, system-ui, sans-serif",
            fontSize: 17,
            lineHeight: 1.4,
            color: "#fecdd3",
          }}
        >
          {commonMistake}
        </div>
      </div>
    </div>
  );
};
