import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

interface SceneHeaderProps {
  sceneNumber: number;
  totalScenes: number;
  moduleRef: string;
  title: string;
  durationFrames: number;
}

export const SceneHeader: React.FC<SceneHeaderProps> = ({
  sceneNumber,
  totalScenes,
  moduleRef,
  title,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, durationFrames], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const sceneLabel = `Scene ${String(sceneNumber).padStart(2, "0")} / ${totalScenes}`;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
        padding: "24px 48px 14px 48px",
        borderBottom: "1px solid rgba(148, 163, 184, 0.16)",
        background:
          "linear-gradient(180deg, rgba(15, 23, 42, 0.96) 0%, rgba(15, 23, 42, 0.72) 100%)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span
            style={{
              fontFamily: "JetBrains Mono, Consolas, monospace",
              fontSize: 18,
              fontWeight: 700,
              color: "#38bdf8",
              background: "rgba(56, 189, 248, 0.12)",
              border: "1px solid rgba(56, 189, 248, 0.35)",
              padding: "6px 14px",
              borderRadius: 8,
            }}
          >
            {sceneLabel}
          </span>
          <span
            style={{
              fontFamily: "JetBrains Mono, Consolas, monospace",
              fontSize: 16,
              fontWeight: 600,
              color: "#34d399",
              background: "rgba(52, 211, 153, 0.12)",
              border: "1px solid rgba(52, 211, 153, 0.3)",
              padding: "6px 12px",
              borderRadius: 8,
              textTransform: "uppercase",
            }}
          >
            {moduleRef}
          </span>
          <h1
            style={{
              margin: 0,
              fontFamily: "Inter, system-ui, sans-serif",
              fontSize: 30,
              fontWeight: 800,
              color: "#f8fafc",
              letterSpacing: "-0.02em",
            }}
          >
            {title}
          </h1>
        </div>

        <div
          style={{
            fontFamily: "Inter, system-ui, sans-serif",
            fontSize: 16,
            fontWeight: 600,
            color: "#94a3b8",
            letterSpacing: "0.04em",
            textTransform: "uppercase",
          }}
        >
          Backend Development Studio
        </div>
      </div>

      <div
        style={{
          width: "100%",
          height: 5,
          background: "rgba(148, 163, 184, 0.18)",
          borderRadius: 999,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: "linear-gradient(90deg, #38bdf8 0%, #34d399 100%)",
            borderRadius: 999,
          }}
        />
      </div>
    </div>
  );
};
