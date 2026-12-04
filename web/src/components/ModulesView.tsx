import { useState, useEffect } from 'react';
import {
  Lightbulb,
  Code2,
  Terminal,
  ListChecks,
  HelpCircle,
  Eye,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import type { CourseModule, StudioProgress } from '../types';

interface ModulesViewProps {
  modules: CourseModule[];
  activeModuleId: string;
  progress: StudioProgress;
  onSelectModule: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onMarkTaskComplete: (id: string) => void;
  onOpenPlaygroundWithCode: (code: string) => void;
}

export function ModulesView({
  modules,
  activeModuleId,
  progress,
  onSelectModule,
  onToggleComplete,
  onMarkTaskComplete,
  onOpenPlaygroundWithCode,
}: ModulesViewProps) {
  const mod = modules.find((m) => m.id === activeModuleId) || modules[0];
  const currentIndex = modules.findIndex((m) => m.id === mod.id);

  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');
  const [checkResult, setCheckResult] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    setShowHint(false);
    setShowSolution(false);
    setUserAnswer('');
    setCheckResult(null);
  }, [mod.id]);

  const handleCheckAnswer = () => {
    const trimmed = userAnswer.trim();
    if (!trimmed) {
      setCheckResult({ ok: false, message: 'Please write your solution before checking.' });
      return;
    }
    const stripComments = (s: string) => s.replace(/\/\/.*$/gm, '').replace(/#.*$/gm, '');
    const generic = new Set(['const', 'let', 'var', 'function', 'return', 'console', 'log', 'if', 'else', 'for', 'req', 'res']);
    const solTokens = Array.from(
      new Set(
        (stripComments(mod.practiceTask.solution).match(/[a-zA-Z_$][a-zA-Z0-9_$]*|\d+/g) || []).filter(
          (t) => t.length > 1 && !generic.has(t),
        ),
      ),
    );
    const checkTokens = solTokens.length > 0 ? solTokens : (mod.practiceTask.solution.match(/[a-zA-Z_$][a-zA-Z0-9_$]*/g) || []);
    const userNorm = stripComments(trimmed).toLowerCase();
    const missing = checkTokens.filter((t) => !userNorm.includes(t.toLowerCase()));
    const matchedCount = checkTokens.length - missing.length;
    const ratio = checkTokens.length > 0 ? matchedCount / checkTokens.length : 1;

    if (ratio >= 0.6) {
      setCheckResult({ ok: true, message: 'Great job! Your answer covers the key logic — task marked completed.' });
      if (!isTaskDone) onMarkTaskComplete(mod.id);
    } else {
      const hints = missing.slice(0, 3).join(', ');
      setCheckResult({
        ok: false,
        message: `Not quite yet (${matchedCount}/${checkTokens.length} key concepts). Try including: ${hints}`,
      });
    }
  };

  const isCompleted = progress.completedModules.includes(mod.id);
  const isTaskDone = progress.completedTasks.includes(mod.id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Top Module Switcher */}
      <div
        className="card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          padding: '14px 20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="badge badge-sky">Module {mod.number} of {modules.length}</span>
          <select
            aria-label="Select module"
            value={mod.id}
            onChange={(e) => onSelectModule(e.target.value)}
            style={{
              background: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 8,
              padding: '7px 12px',
              fontSize: '0.9rem',
              fontWeight: 600,
              fontFamily: 'var(--font-sans)',
            }}
          >
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.number}. {m.title}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            className="btn btn-secondary"
            disabled={currentIndex <= 0}
            onClick={() => onSelectModule(modules[currentIndex - 1].id)}
          >
            <ChevronLeft size={16} />
            Prev
          </button>
          <button
            className="btn btn-secondary"
            disabled={currentIndex >= modules.length - 1}
            onClick={() => onSelectModule(modules[currentIndex + 1].id)}
          >
            Next
            <ChevronRight size={16} />
          </button>
          <button
            className={`btn ${isCompleted ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => onToggleComplete(mod.id)}
          >
            <CheckCircle2 size={16} />
            {isCompleted ? 'Completed' : 'Mark Complete'}
          </button>
        </div>
      </div>

      {/* Step 1 & 2: Simple Intro + Relatable Analogy */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 16,
        }}
      >
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Sparkles size={18} color="var(--accent-sky)" />
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>1. Simple Intro</h2>
          </div>
          <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
            {mod.simpleIntro}
          </p>
        </div>

        <div
          className="card"
          style={{
            borderColor: 'rgba(245, 158, 11, 0.25)',
            background: 'linear-gradient(180deg, rgba(245,158,11,0.06) 0%, var(--bg-surface) 100%)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Lightbulb size={18} color="var(--accent-amber)" />
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>2. Relatable Analogy</h2>
          </div>
          <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
            {mod.analogy}
          </p>
        </div>
      </div>

      {/* Step 3 & 4: Code Example + Expected Output */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 16,
        }}
      >
        <div className="card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Code2 size={18} color="var(--accent-emerald)" />
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>3. Code Example</h2>
            </div>
            <button
              className="btn btn-secondary"
              style={{ padding: '5px 10px', fontSize: '0.78rem' }}
              onClick={() => onOpenPlaygroundWithCode(mod.codeExample)}
            >
              Try in Playground
            </button>
          </div>
          <pre className="code-block">{mod.codeExample}</pre>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Terminal size={18} color="var(--accent-sky)" />
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>4. Expected Output</h2>
          </div>
          <pre
            className="code-block"
            style={{ color: '#34d399', borderColor: 'rgba(16,185,129,0.25)' }}
          >
            {mod.expectedOutput}
          </pre>
        </div>
      </div>

      {/* Step 5: Line-by-Line Breakdown */}
      <div className="card">
        <h2 style={{ margin: '0 0 14px 0', fontSize: '1.1rem' }}>5. Line-by-Line Breakdown</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {mod.lineByLine.map((item, idx) => (
            <div
              key={idx}
              className="card-elevated"
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(220px, 1fr) 1.4fr',
                gap: 14,
                alignItems: 'center',
              }}
            >
              <code
                style={{
                  fontSize: '0.82rem',
                  color: 'var(--accent-sky)',
                  background: '#06090f',
                  padding: '6px 10px',
                  borderRadius: 6,
                  overflowX: 'auto',
                }}
              >
                {item.line}
              </code>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {item.explain}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Step 6: Interactive Practice Task */}
      <div
        className="card"
        style={{
          borderColor: 'rgba(167, 139, 250, 0.3)',
          background: 'linear-gradient(180deg, rgba(167,139,250,0.06) 0%, var(--bg-surface) 100%)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 12,
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>6. Interactive Practice Task</h2>
          {isTaskDone && <span className="badge badge-emerald">Task Completed</span>}
        </div>

        <p style={{ color: 'var(--text-primary)', margin: '0 0 14px 0', lineHeight: 1.6 }}>
          {mod.practiceTask.prompt}
        </p>

        <textarea
          value={userAnswer}
          onChange={(e) => setUserAnswer(e.target.value)}
          placeholder="Type your solution or notes here..."
          rows={3}
          style={{
            width: '100%',
            background: '#06090f',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 9,
            padding: '10px 12px',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.85rem',
            marginBottom: 12,
            resize: 'vertical',
          }}
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button className="btn btn-primary" onClick={handleCheckAnswer}>
            <CheckCircle2 size={16} />
            Check Answer
          </button>
          <button className="btn btn-amber" onClick={() => setShowHint((v) => !v)}>
            <HelpCircle size={16} />
            {showHint ? 'Hide Hint' : 'Hint'}
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => setShowSolution((v) => !v)}
          >
            <Eye size={16} />
            {showSolution ? 'Hide Solution' : 'Reveal Solution'}
          </button>
        </div>

        {checkResult && (
          <div
            className="card-elevated"
            style={{
              marginTop: 12,
              borderColor: checkResult.ok ? 'rgba(16,185,129,0.45)' : 'rgba(244,63,94,0.45)',
              color: checkResult.ok ? '#6ee7b7' : '#fda4af',
              fontSize: '0.88rem',
            }}
          >
            {checkResult.message}
          </div>
        )}

        {showHint && (
          <div
            className="card-elevated"
            style={{
              marginTop: 14,
              borderColor: 'rgba(245,158,11,0.35)',
              color: '#fcd34d',
              fontSize: '0.9rem',
            }}
          >
            <strong>Hint:</strong> {mod.practiceTask.hint}
          </div>
        )}

        {showSolution && (
          <div
            className="card-elevated"
            style={{
              marginTop: 14,
              borderColor: 'rgba(16,185,129,0.35)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ fontSize: '0.85rem', color: 'var(--accent-emerald)', fontWeight: 600 }}>
              Solution:
            </div>
            <pre className="code-block">{mod.practiceTask.solution}</pre>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              <strong>Explanation:</strong> {mod.practiceTask.explanation}
            </div>
          </div>
        )}
      </div>

      {/* Step 7: Revision Points */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <ListChecks size={18} color="var(--accent-emerald)" />
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>7. Key Revision Points</h2>
        </div>
        <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {mod.revisionPoints.map((pt, i) => (
            <li key={i} style={{ color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              {pt}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
