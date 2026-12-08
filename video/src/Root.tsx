import React from "react";
import { Composition, Series } from "remotion";
import timingManifestJson from "./timing-manifest.json";
import scenesJson from "./scenes.json";
import lmsManifestJson from "./lms-manifest.json";
import lmsClassesJson from "./lms-classes.json";
import hinglishManifestJson from "./timing-manifest-hinglish.json";
import hinglishScenesJson from "./scenes-hinglish.json";
import { SceneData, TimingManifest } from "./types";
import { SceneTemplate } from "./scenes/SceneTemplate";
import { BeginnerLessonTemplate } from "./scenes/BeginnerLessonTemplate";

const manifest = timingManifestJson as TimingManifest;
const scenesData = scenesJson as SceneData[];
const lmsManifest = lmsManifestJson as TimingManifest;
const lmsClassesData = lmsClassesJson as SceneData[];
const hManifest = hinglishManifestJson as TimingManifest;
const hScenesData = hinglishScenesJson as SceneData[];

const MasterclassHinglishComposition: React.FC = () => {
  return (
    <Series>
      {hManifest.scenes.map((timing) => {
        const scene = hScenesData.find((s) => s.id === timing.id) ?? hScenesData[0];
        return (
          <Series.Sequence key={timing.id} durationInFrames={timing.durationFrames}>
            <SceneTemplate scene={scene} timing={timing} totalScenes={hManifest.scenes.length} />
          </Series.Sequence>
        );
      })}
    </Series>
  );
};

const MasterclassComposition: React.FC = () => {
  return (
    <Series>
      {manifest.scenes.map((timing) => {
        const scene =
          scenesData.find((s) => s.id === timing.id) ?? scenesData[0];
        return (
          <Series.Sequence
            key={timing.id}
            durationInFrames={timing.durationFrames}
          >
            <SceneTemplate
              scene={scene}
              timing={timing}
              totalScenes={manifest.scenes.length}
            />
          </Series.Sequence>
        );
      })}
    </Series>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {manifest.scenes.map((timing) => {
        const scene =
          scenesData.find((s) => s.id === timing.id) ?? scenesData[0];
        return (
          <Composition
            key={timing.id}
            id={timing.id}
            component={SceneTemplate as unknown as React.ComponentType<Record<string, unknown>>}
            durationInFrames={timing.durationFrames}
            fps={manifest.fps}
            width={1920}
            height={1080}
            defaultProps={{
              scene,
              timing,
              totalScenes: manifest.scenes.length,
            }}
          />
        );
      })}

      {lmsManifest.scenes.map((timing) => {
        const scene =
          lmsClassesData.find((s) => s.id === (timing.baseId ?? timing.id)) ?? lmsClassesData[0];
        const comp =
          timing.stepsTiming && timing.stepsTiming.length > 0
            ? BeginnerLessonTemplate
            : SceneTemplate;
        return (
          <Composition
            key={timing.id}
            id={timing.id}
            component={comp as unknown as React.ComponentType<Record<string, unknown>>}
            durationInFrames={timing.durationFrames}
            fps={lmsManifest.fps}
            width={1920}
            height={1080}
            defaultProps={{
              scene,
              timing,
              totalScenes: lmsManifest.scenes.length,
            }}
          />
        );
      })}

      <Composition
        id="Masterclass"
        component={MasterclassComposition}
        durationInFrames={manifest.totalFrames}
        fps={manifest.fps}
        width={1920}
        height={1080}
      />

      <Composition
        id="MasterclassHinglish"
        component={MasterclassHinglishComposition}
        durationInFrames={hManifest.totalFrames}
        fps={hManifest.fps}
        width={1920}
        height={1080}
      />
    </>
  );
};
