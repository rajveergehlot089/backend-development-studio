import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { SceneData, TimingScene } from "../types";
import { SceneHeader } from "../components/SceneHeader";
import { CodeBlock } from "../components/CodeBlock";
import { TerminalOutput } from "../components/TerminalOutput";
import { CalloutCards } from "../components/CalloutCards";
import { BackendVisualizers } from "../components/BackendVisualizers";
import { CaptionsOverlay } from "../components/CaptionsOverlay";

export interface SceneTemplateProps {
  scene: SceneData;
  timing: TimingScene;
  totalScenes: number;
}

export const SceneTemplate: React.FC<SceneTemplateProps> = ({
  scene,
  timing,
  totalScenes,
}) => {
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

      <SceneHeader
        sceneNumber={scene.number}
        totalScenes={totalScenes}
        moduleRef={scene.moduleRef}
        title={scene.title}
        durationFrames={timing.durationFrames}
      />

      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "1fr 1.08fr",
          gap: 32,
          padding: "28px 48px 130px 48px",
          alignItems: "start",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <BackendVisualizers sceneNumber={scene.number} />
          <CalloutCards
            keyTakeaways={scene.keyTakeaways}
            commonMistake={scene.commonMistake}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <CodeBlock
            code={scene.codeSnippet}
            durationFrames={timing.durationFrames}
          />
          <TerminalOutput
            output={scene.expectedOutput}
            durationFrames={timing.durationFrames}
          />
        </div>
      </div>

      <CaptionsOverlay
        narration={scene.narration}
        durationFrames={timing.durationFrames}
      />
    </AbsoluteFill>
  );
};
