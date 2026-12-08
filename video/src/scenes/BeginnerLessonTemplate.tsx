import React from "react";
import { AbsoluteFill, Audio, Series, staticFile, useCurrentFrame, interpolate } from "remotion";
import { SceneData, StepTiming, TimingScene } from "../types";
import { SceneHeader } from "../components/SceneHeader";
import { CodeBlock } from "../components/CodeBlock";
import { TerminalOutput } from "../components/TerminalOutput";
import { CaptionsOverlay } from "../components/CaptionsOverlay";

export interface BeginnerLessonTemplateProps {
  scene: SceneData;
  timing: TimingScene;
  totalScenes: number;
}

const StepSlide: React.FC<{
  step: StepTiming;
  stepIndex: number;
  totalSteps: number;
  langLabel: string;
}> = ({ step, stepIndex, totalSteps, langLabel }) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "grid",
        gridTemplateColumns: "0.95fr 1.15fr",
        gap: 32,
        padding: "112px 48px 136px 48px",
        alignItems: "start",
        opacity: fadeIn,
      }}
    >
      {/* Left: Step Badge + Plain-Language Explanation */}
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <span
            style={{
              background: "rgba(56, 189, 248, 0.14)",
              border: "1px solid rgba(56, 189, 248, 0.4)",
              color: "#38bdf8",
              padding: "6px 14px",
              borderRadius: 999,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: 0.4,
            }}
          >
            Step {stepIndex + 1} of {totalSteps} • {step.badge}
          </span>
          <span
            style={{
              background: "rgba(52, 211, 153, 0.14)",
              border: "1px solid rgba(52, 211, 153, 0.35)",
              color: "#34d399",
              padding: "6px 12px",
              borderRadius: 999,
              fontSize: 16,
              fontWeight: 600,
            }}
          >
            {langLabel}
          </span>
        </div>

        {/* Step progress dots */}
        <div style={{ display: "flex", gap: 8 }}>
          {Array.from({ length: totalSteps }).map((_, idx) => (
            <div
              key={idx}
              style={{
                flex: 1,
                height: 6,
                borderRadius: 999,
                background:
                  idx <= stepIndex
                    ? "linear-gradient(90deg, #38bdf8, #34d399)"
                    : "rgba(148, 163, 184, 0.2)",
              }}
            />
          ))}
        </div>

        <div
          style={{
            background: "rgba(15, 23, 42, 0.88)",
            border: "1px solid rgba(148, 163, 184, 0.22)",
            borderRadius: 18,
            padding: 26,
            boxShadow: "0 16px 40px rgba(0,0,0,0.35)",
          }}
        >
          <h2
            style={{
              margin: "0 0 14px 0",
              fontSize: 30,
              lineHeight: 1.25,
              color: "#f8fafc",
              fontWeight: 700,
            }}
          >
            {step.title}
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: 22,
              lineHeight: 1.55,
              color: "#cbd5e1",
              whiteSpace: "pre-line",
            }}
          >
            {step.explanation}
          </p>
        </div>
      </div>

      {/* Right: Full Working Code + Output */}
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <CodeBlock code={step.code} durationFrames={step.durationFrames} />
        <TerminalOutput output={step.output} durationFrames={step.durationFrames} />
      </div>

      <CaptionsOverlay narration={step.narration} durationFrames={step.durationFrames} />
    </div>
  );
};

export const BeginnerLessonTemplate: React.FC<BeginnerLessonTemplateProps> = ({
  scene,
  timing,
  totalScenes,
}) => {
  const steps = timing.stepsTiming ?? [];
  const langLabel = timing.lang === "english" ? "Simple English" : "Hinglish Teacher";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#090d16",
        backgroundImage:
          "radial-gradient(circle at 18% 20%, rgba(56, 189, 248, 0.08), transparent 45%), radial-gradient(circle at 82% 75%, rgba(52, 211, 153, 0.07), transparent 45%)",
        color: "#f8fafc",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Audio src={staticFile(timing.audioFile)} />

      <Series>
        {steps.map((step, idx) => (
          <Series.Sequence key={`${timing.id}-step-${idx}`} durationInFrames={step.durationFrames}>
            <StepSlide
              step={step}
              stepIndex={idx}
              totalSteps={steps.length}
              langLabel={langLabel}
            />
          </Series.Sequence>
        ))}
      </Series>

      <SceneHeader
        sceneNumber={scene.number}
        totalScenes={totalScenes}
        moduleRef={scene.moduleRef}
        title={scene.title}
        durationFrames={timing.durationFrames}
      />
    </AbsoluteFill>
  );
};
