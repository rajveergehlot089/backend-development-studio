import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

interface CaptionsOverlayProps {
  narration: string;
  durationFrames: number;
}

interface CaptionChunk {
  text: string;
  startMs: number;
  endMs: number;
}

export const CaptionsOverlay: React.FC<CaptionsOverlayProps> = ({
  narration,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;
  const totalMs = (durationFrames / fps) * 1000;

  const chunks: CaptionChunk[] = useMemo(() => {
    const words = narration.trim().split(/\s+/).filter(Boolean);
    const wordsPerChunk = 12;
    const rawChunks: string[] = [];
    for (let i = 0; i < words.length; i += wordsPerChunk) {
      rawChunks.push(words.slice(i, i + wordsPerChunk).join(" "));
    }
    if (rawChunks.length === 0) return [];
    const usableMs = Math.max(1000, totalMs - 600);
    const chunkMs = usableMs / rawChunks.length;
    return rawChunks.map((text, idx) => ({
      text,
      startMs: idx * chunkMs,
      endMs: (idx + 1) * chunkMs,
    }));
  }, [narration, totalMs]);

  const active = chunks.find(
    (c) => currentMs >= c.startMs && currentMs < c.endMs
  );

  if (!active) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 36,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        padding: "0 120px",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          background: "rgba(2, 6, 23, 0.88)",
          border: "1px solid rgba(148, 163, 184, 0.28)",
          borderRadius: 12,
          padding: "12px 26px",
          maxWidth: 1280,
          boxShadow: "0 12px 32px rgba(0, 0, 0, 0.45)",
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: "Inter, system-ui, sans-serif",
            fontSize: 24,
            fontWeight: 600,
            lineHeight: 1.38,
            color: "#f8fafc",
            textAlign: "center",
          }}
        >
          {active.text}
        </p>
      </div>
    </div>
  );
};
