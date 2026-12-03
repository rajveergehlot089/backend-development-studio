import {
  Play,
  BookOpen,
  CheckCircle2,
  ListTodo,
  Video,
  Award,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import type { CourseData, StudioProgress, StudioView } from '../types';

interface DashboardViewProps {
  course: CourseData;
  progress: StudioProgress;
  onNavigate: (view: StudioView) => void;
  onSelectModule: (moduleId: string) => void;
  onResetProgress: () => void;
}

export function DashboardView({
  course,
  progress,
  onNavigate,
  onSelectModule,
  onResetProgress,
}: DashboardViewProps) {
  const totalModules = course.modules.length;
  const completedCount = progress.completedModules.length;
  const remainingTasks = Math.max(0, totalModules - progress.completedTasks.length);
  const modulePercent = Math.round((completedCount / totalModules) * 100);

  const videoPercent =
    progress.videoDuration > 0
      ? Math.min(100, Math.round((progress.videoTime / progress.videoDuration) * 100))
      : 0;

  const lastMod =
    course.modules.find((m) => m.id === progress.lastModuleId) || course.modules[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Hero Banner */}
      <div
        className="card"
        style={{
          background:
            'linear-gradient(135deg, rgba(16,185,129,0.12) 0%, rgba(15,22,35,0.98) 55%, rgba(56,189,248,0.08) 100%)',
          borderColor: 'rgba(16,185,129,0.28)',
          padding: '28px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
        }}
      >
        <div style={{ maxWidth: 680 }}>
          <span className="badge badge-emerald" style={{ marginBottom: 12 }}>
            17-Module Interactive Masterclass
          </span>
          <h1 style={{ fontSize: '2rem', margin: '0 0 8px 0', lineHeight: 1.15 }}>
            {course.courseTitle}
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: '0 0 20px 0', fontSize: '1rem' }}>
            {course.subtitle}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button
              className="btn btn-primary"
              onClick={() => {
                onSelectModule(lastMod.id);
                onNavigate('modules');
              }}
            >
              <Play size={16} />
              Resume Learning: Mod {lastMod.number}
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigate('video')}>
              <Video size={16} />
              Watch Video Masterclass
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigate('playground')}>
              Open Code Playground
            </button>
          </div>
        </div>

        {/* Progress Ring Summary */}
        <div
          className="card-elevated"
          style={{
            minWidth: 210,
            textAlign: 'center',
            padding: '20px 24px',
          }}
        >
          <div
            style={{
              fontSize: '2.4rem',
              fontWeight: 700,
              fontFamily: 'var(--font-display)',
              color: 'var(--accent-emerald)',
              lineHeight: 1,
            }}
          >
            {modulePercent}%
          </div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: 6 }}>
            Course Completion
          </div>
          <div
            style={{
              height: 7,
              background: 'var(--bg-obsidian)',
              borderRadius: 999,
              marginTop: 12,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${modulePercent}%`,
                height: '100%',
                background: 'var(--accent-emerald)',
                borderRadius: 999,
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
        }}
      >
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Completed Lessons
            </span>
            <CheckCircle2 size={18} color="var(--accent-emerald)" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: 8 }}>
            {completedCount} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ {totalModules}</span>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Remaining Practice Tasks
            </span>
            <ListTodo size={18} color="var(--accent-amber)" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: 8 }}>
            {remainingTasks} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>tasks</span>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Video Progress
            </span>
            <Video size={18} color="var(--accent-sky)" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: 8 }}>
            {videoPercent}%
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Final Assessment
            </span>
            <Award size={18} color="var(--accent-violet)" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: 8 }}>
            {progress.finalAssessmentScore
              ? `${progress.finalAssessmentScore.score}/${progress.finalAssessmentScore.total}`
              : 'Not taken'}
          </div>
        </div>
      </div>

      {/* 17-Module Curriculum Grid */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 16,
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BookOpen size={20} color="var(--accent-emerald)" />
            <h2 style={{ margin: 0, fontSize: '1.2rem' }}>17-Module Curriculum</h2>
          </div>
          <button
            className="btn btn-ghost"
            style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}
            onClick={onResetProgress}
          >
            <RotateCcw size={14} />
            Reset Progress
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
            gap: 12,
          }}
        >
          {course.modules.map((mod) => {
            const isDone = progress.completedModules.includes(mod.id);
            const taskDone = progress.completedTasks.includes(mod.id);
            return (
              <button
                key={mod.id}
                onClick={() => {
                  onSelectModule(mod.id);
                  onNavigate('modules');
                }}
                style={{
                  textAlign: 'left',
                  background: 'var(--bg-elevated)',
                  border: `1px solid ${isDone ? 'rgba(16,185,129,0.4)' : 'var(--border-subtle)'}`,
                  borderRadius: 11,
                  padding: '14px 16px',
                  cursor: 'pointer',
                  color: 'var(--text-primary)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  transition: 'border-color 0.15s ease, transform 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className="badge badge-sky">Module {mod.number}</span>
                  {isDone ? (
                    <span className="badge badge-emerald">Completed</span>
                  ) : taskDone ? (
                    <span className="badge badge-amber">Task Done</span>
                  ) : (
                    <ArrowRight size={15} color="var(--text-muted)" />
                  )}
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{mod.title}</div>
                <div
                  style={{
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {mod.simpleIntro}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
