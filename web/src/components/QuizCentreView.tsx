import { useState } from 'react';
import { CheckCircle2, XCircle, Award, RotateCcw } from 'lucide-react';
import type { CourseData, QuizQuestion, StudioProgress } from '../types';

interface QuizCentreViewProps {
  course: CourseData;
  progress: StudioProgress;
  onSaveModuleScore: (moduleId: string, score: number, total: number) => void;
  onSaveFinalScore: (score: number, total: number) => void;
}

export function QuizCentreView({
  course,
  progress,
  onSaveModuleScore,
  onSaveFinalScore,
}: QuizCentreViewProps) {
  const [selectedQuizId, setSelectedQuizId] = useState<string>('final');
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const isFinal = selectedQuizId === 'final';
  const activeModule = course.modules.find((m) => m.id === selectedQuizId);
  const questions: QuizQuestion[] = isFinal
    ? course.finalAssessment
    : activeModule?.quiz || [];

  const handleSelectQuiz = (id: string) => {
    setSelectedQuizId(id);
    setAnswers({});
    setSubmitted(false);
  };

  const handleOptionClick = (qIdx: number, oIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }));
  };

  const handleSubmit = () => {
    let score = 0;
    questions.forEach((q, idx) => {
      const chosen = answers[idx];
      if (chosen !== undefined && q.options[chosen]?.isCorrect) {
        score += 1;
      }
    });
    setSubmitted(true);
    if (isFinal) {
      onSaveFinalScore(score, questions.length);
    } else if (activeModule) {
      onSaveModuleScore(activeModule.id, score, questions.length);
    }
  };

  const currentScore = questions.reduce((acc, q, idx) => {
    const chosen = answers[idx];
    return chosen !== undefined && q.options[chosen]?.isCorrect ? acc + 1 : acc;
  }, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Quiz Selector */}
      <div
        className="card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Award size={20} color="var(--accent-violet)" />
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Quiz Centre</h2>
          <select
            aria-label="Select quiz"
            value={selectedQuizId}
            onChange={(e) => handleSelectQuiz(e.target.value)}
            style={{
              background: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 8,
              padding: '7px 12px',
              fontSize: '0.9rem',
              fontWeight: 600,
            }}
          >
            <option value="final">
              Final Assessment ({course.finalAssessment.length} Questions)
            </option>
            {course.modules.map((m) => {
              const saved = progress.quizScores[m.id];
              return (
                <option key={m.id} value={m.id}>
                  Module {m.number}: {m.title}
                  {saved ? ` (${saved.score}/${saved.total})` : ''}
                </option>
              );
            })}
          </select>
        </div>

        {submitted && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="badge badge-emerald" style={{ fontSize: '0.85rem', padding: '6px 12px' }}>
              Score: {currentScore} / {questions.length}
            </span>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
              }}
            >
              <RotateCcw size={15} /> Retake
            </button>
          </div>
        )}
      </div>

      {/* Questions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {questions.map((q, qIdx) => {
          const chosenIdx = answers[qIdx];
          return (
            <div key={qIdx} className="card">
              <div style={{ fontWeight: 600, fontSize: '1rem', marginBottom: 12 }}>
                {qIdx + 1}. {q.question}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {q.options.map((opt, oIdx) => {
                  const isChosen = chosenIdx === oIdx;
                  let borderColor = isChosen ? 'var(--accent-sky)' : 'var(--border-subtle)';
                  let bg = isChosen ? 'var(--accent-sky-dim)' : 'var(--bg-elevated)';

                  if (submitted) {
                    if (opt.isCorrect) {
                      borderColor = 'var(--accent-emerald)';
                      bg = 'var(--accent-emerald-dim)';
                    } else if (isChosen && !opt.isCorrect) {
                      borderColor = 'var(--accent-rose)';
                      bg = 'var(--accent-rose-dim)';
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      onClick={() => handleOptionClick(qIdx, oIdx)}
                      style={{
                        textAlign: 'left',
                        background: bg,
                        border: `1px solid ${borderColor}`,
                        borderRadius: 9,
                        padding: '10px 14px',
                        cursor: submitted ? 'default' : 'pointer',
                        color: 'var(--text-primary)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span>{opt.text}</span>
                        {submitted && opt.isCorrect && (
                          <CheckCircle2 size={16} color="var(--accent-emerald)" />
                        )}
                        {submitted && isChosen && !opt.isCorrect && (
                          <XCircle size={16} color="var(--accent-rose)" />
                        )}
                      </div>
                      {submitted && (isChosen || opt.isCorrect) && (
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                          {opt.explanation}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {!submitted && questions.length > 0 && (
        <div>
          <button className="btn btn-primary" onClick={handleSubmit}>
            Submit Answers
          </button>
        </div>
      )}
    </div>
  );
}
