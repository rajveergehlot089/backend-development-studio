import { useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Video,
  Cpu,
  Terminal,
  Award,
  Menu,
  X,
  Server,
} from 'lucide-react';
import courseJson from './data/course-data.json';
import scenesJson from './data/scenes.json';
import type { CourseData, StudioView, VideoScene } from './types';
import { useStudioProgress } from './hooks/useStudioProgress';
import { DashboardView } from './components/DashboardView';
import { ModulesView } from './components/ModulesView';
import { VideoPlayerView } from './components/VideoPlayerView';
import { VisualizersView } from './components/VisualizersView';
import { PlaygroundView } from './components/PlaygroundView';
import { QuizCentreView } from './components/QuizCentreView';

const course = courseJson as CourseData;
const scenes = scenesJson as VideoScene[];

const NAV_ITEMS: { id: StudioView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'modules', label: '17-Module Studio', icon: BookOpen },
  { id: 'video', label: 'Video Masterclass', icon: Video },
  { id: 'visualizers', label: 'Visualizers', icon: Cpu },
  { id: 'playground', label: 'Code Playground', icon: Terminal },
  { id: 'quiz', label: 'Quiz Centre', icon: Award },
];

export function App() {
  const [view, setView] = useState<StudioView>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [playgroundCode, setPlaygroundCode] = useState<string | undefined>(undefined);

  const {
    progress,
    toggleModuleComplete,
    markTaskComplete,
    saveQuizScore,
    saveFinalScore,
    updateVideoProgress,
    setLastModule,
    resetProgress,
  } = useStudioProgress();

  const handleSelectModule = (moduleId: string) => {
    setLastModule(moduleId);
  };

  const handleNavigate = (nextView: StudioView) => {
    setView(nextView);
    setSidebarOpen(false);
  };

  const handleOpenPlaygroundWithCode = (code: string) => {
    setPlaygroundCode(code);
    setView('playground');
  };

  return (
    <div className="studio-shell">
      {/* Sidebar */}
      <aside className={`studio-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div
          style={{
            padding: '18px 20px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: 'var(--accent-emerald-dim)',
                border: '1px solid rgba(16,185,129,0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Server size={18} color="var(--accent-emerald)" />
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem' }}>
                BACKEND STUDIO
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                Node • Express • Mongo • SQL
              </div>
            </div>
          </div>
          <button
            className="btn btn-ghost"
            style={{ padding: 4, display: sidebarOpen ? 'inline-flex' : 'none' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav style={{ padding: '14px 12px', display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 9,
                  border: 'none',
                  background: active ? 'var(--accent-emerald-dim)' : 'transparent',
                  color: active ? 'var(--accent-emerald)' : 'var(--text-secondary)',
                  fontWeight: active ? 600 : 500,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <Icon size={17} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div
          style={{
            padding: '14px 16px',
            borderTop: '1px solid var(--border-subtle)',
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
          }}
        >
          Progress: {progress.completedModules.length} / {course.modules.length} modules
        </div>
      </aside>

      {/* Main Content */}
      <div className="studio-main">
        <header className="studio-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              className="btn btn-ghost"
              style={{ padding: 6 }}
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle navigation"
            >
              <Menu size={20} />
            </button>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '1rem' }}>
              {NAV_ITEMS.find((n) => n.id === view)?.label}
            </span>
          </div>

          <span className="badge badge-emerald">
            {progress.completedModules.length}/{course.modules.length} Completed
          </span>
        </header>

        <main className="studio-content">
          {view === 'dashboard' && (
            <DashboardView
              course={course}
              progress={progress}
              onNavigate={handleNavigate}
              onSelectModule={handleSelectModule}
              onResetProgress={resetProgress}
            />
          )}

          {view === 'modules' && (
            <ModulesView
              modules={course.modules}
              activeModuleId={progress.lastModuleId}
              progress={progress}
              onSelectModule={handleSelectModule}
              onToggleComplete={toggleModuleComplete}
              onMarkTaskComplete={markTaskComplete}
              onOpenPlaygroundWithCode={handleOpenPlaygroundWithCode}
            />
          )}

          {view === 'video' && (
            <VideoPlayerView
              scenes={scenes}
              savedTime={progress.videoTime}
              onSaveProgress={updateVideoProgress}
              onJumpToModule={(modId) => {
                handleSelectModule(modId);
                handleNavigate('modules');
              }}
            />
          )}

          {view === 'visualizers' && <VisualizersView />}

          {view === 'playground' && <PlaygroundView initialCode={playgroundCode} />}

          {view === 'quiz' && (
            <QuizCentreView
              course={course}
              progress={progress}
              onSaveModuleScore={saveQuizScore}
              onSaveFinalScore={saveFinalScore}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
