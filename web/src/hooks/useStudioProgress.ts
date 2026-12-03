import { useState, useEffect, useCallback } from 'react';
import type { StudioProgress } from '../types';

const STORAGE_KEY = 'bds_studio_progress_v1';

const DEFAULT_PROGRESS: StudioProgress = {
  completedModules: [],
  completedTasks: [],
  quizScores: {},
  finalAssessmentScore: null,
  videoTime: 0,
  videoDuration: 0,
  lastModuleId: 'mod-01',
};

export function useStudioProgress() {
  const [progress, setProgress] = useState<StudioProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
      }
    } catch {
      // ignore malformed storage
    }
    return DEFAULT_PROGRESS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore quota errors
    }
  }, [progress]);

  const toggleModuleComplete = useCallback((moduleId: string) => {
    setProgress((prev) => {
      const exists = prev.completedModules.includes(moduleId);
      return {
        ...prev,
        completedModules: exists
          ? prev.completedModules.filter((id) => id !== moduleId)
          : [...prev.completedModules, moduleId],
      };
    });
  }, []);

  const markTaskComplete = useCallback((moduleId: string) => {
    setProgress((prev) => {
      if (prev.completedTasks.includes(moduleId)) return prev;
      return {
        ...prev,
        completedTasks: [...prev.completedTasks, moduleId],
      };
    });
  }, []);

  const saveQuizScore = useCallback((moduleId: string, score: number, total: number) => {
    setProgress((prev) => ({
      ...prev,
      quizScores: {
        ...prev.quizScores,
        [moduleId]: { score, total },
      },
    }));
  }, []);

  const saveFinalScore = useCallback((score: number, total: number) => {
    setProgress((prev) => ({
      ...prev,
      finalAssessmentScore: { score, total },
    }));
  }, []);

  const updateVideoProgress = useCallback((videoTime: number, videoDuration: number) => {
    setProgress((prev) => ({
      ...prev,
      videoTime,
      videoDuration: videoDuration || prev.videoDuration,
    }));
  }, []);

  const setLastModule = useCallback((moduleId: string) => {
    setProgress((prev) => ({
      ...prev,
      lastModuleId: moduleId,
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return {
    progress,
    toggleModuleComplete,
    markTaskComplete,
    saveQuizScore,
    saveFinalScore,
    updateVideoProgress,
    setLastModule,
    resetProgress,
  };
}
