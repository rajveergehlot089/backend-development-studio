export interface TimingScene {
  id: string;
  number: number;
  title: string;
  moduleRef: string;
  durationSec: number;
  durationFrames: number;
  startSec: number;
  startFrame: number;
  audioFile: string;
}

export interface TimingManifest {
  fps: number;
  paddingSec: number;
  totalDurationSec: number;
  totalFrames: number;
  scenes: TimingScene[];
}

export interface SceneData {
  id: string;
  number: number;
  title: string;
  moduleRef: string;
  narration: string;
  codeSnippet: string;
  expectedOutput: string;
  keyTakeaways: string[];
  commonMistake: string;
}
