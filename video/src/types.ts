export interface LessonStep {
  title: string;
  badge: string;
  explanation: string;
  code: string;
  output: string;
  narration?: string;
  narrationEnglish?: string;
}

export interface StepTiming {
  title: string;
  badge: string;
  explanation: string;
  code: string;
  output: string;
  narration: string;
  startFrame: number;
  durationFrames: number;
}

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
  lang?: "hinglish" | "english";
  baseId?: string;
  stepsTiming?: StepTiming[];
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
  narrationEnglish?: string;
  codeSnippet: string;
  expectedOutput: string;
  keyTakeaways: string[];
  commonMistake: string;
  task?: string;
  steps?: LessonStep[];
}
