import { useRef, useState, useEffect } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Search,
  BookOpen,
  AlertCircle,
} from 'lucide-react';
import type { VideoScene } from '../types';
import lmsClassesJson from '../data/lms-classes.json';

interface VideoPlayerViewProps {
  scenes: VideoScene[];
  savedTime: number;
  onSaveProgress: (time: number, duration: number) => void;
  onJumpToModule: (moduleId: string) => void;
}

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

export function VideoPlayerView({
  scenes,
  savedTime,
  onSaveProgress,
  onJumpToModule,
}: VideoPlayerViewProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(savedTime || 0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [videoError, setVideoError] = useState(false);
  const [videoSource, setVideoSource] = useState<'masterclass' | string>('masterclass');
  const [classLang, setClassLang] = useState<'hinglish' | 'english'>('hinglish');

  const lmsClasses = lmsClassesJson;
  const activeLmsClass = lmsClasses.find((c) => c.id === videoSource) ?? null;
  const hasMultiLang = Boolean(
    activeLmsClass && 'steps' in activeLmsClass && Array.isArray((activeLmsClass as { steps?: unknown[] }).steps) && (activeLmsClass as { steps: unknown[] }).steps.length > 0
  );

  const activeVideoSrc =
    videoSource === 'masterclass'
      ? '/video/backend-masterclass-1080p.mp4'
      : videoSource === 'masterclass-hinglish'
        ? '/video/backend-masterclass-hinglish-1080p.mp4'
        : activeLmsClass
          ? `/video/lms-classes/${activeLmsClass.id}${hasMultiLang ? `-${classLang}` : ''}.mp4`
          : `/video/chapters/${videoSource}.mp4`;
  const activeVttSrc =
    videoSource === 'masterclass'
      ? '/video/backend-masterclass.vtt'
      : videoSource === 'masterclass-hinglish'
        ? '/video/backend-masterclass-hinglish.vtt'
        : activeLmsClass
          ? `/video/lms-classes/${activeLmsClass.id}${hasMultiLang ? `-${classLang}` : ''}.vtt`
          : `/video/chapters/${videoSource}.vtt`;

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.playbackRate = speed;
  }, [speed]);

  const handleLoadedMetadata = () => {
    const vid = videoRef.current;
    if (!vid) return;
    setDuration(vid.duration);
    if (savedTime > 0 && savedTime < vid.duration) {
      vid.currentTime = savedTime;
    }
  };

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid) return;
    setCurrentTime(vid.currentTime);
    onSaveProgress(vid.currentTime, vid.duration || duration);
  };

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const handleSeek = (val: number) => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = val;
    setCurrentTime(val);
  };

  const handleVolumeChange = (val: number) => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.volume = val;
    setVolume(val);
    setIsMuted(val === 0);
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen().catch(() => {});
    }
  };

  const jumpToChapter = (idx: number) => {
    setActiveSceneIdx(idx);
    const vid = videoRef.current;
    if (vid && duration > 0) {
      const target = (idx / scenes.length) * duration;
      vid.currentTime = target;
      setCurrentTime(target);
    }
  };

  const formatTime = (sec: number) => {
    if (!Number.isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const filteredScenes = scenes.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.narration.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeScene = scenes[activeSceneIdx] || scenes[0];

  return (
    <>
      {hasMultiLang && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Voiceover Language:</span>
          <button
            type="button"
            className={`btn btn-sm ${classLang === 'hinglish' ? 'btn-primary' : 'btn-ghost'}`}
            style={classLang !== 'hinglish' ? { color: 'var(--text-primary)', border: '1px solid rgba(148, 163, 184, 0.35)' } : undefined}
            onClick={() => {
              setClassLang('hinglish');
              setVideoError(false);
              setIsPlaying(false);
            }}
          >
            Hinglish (Teacher)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${classLang === 'english' ? 'btn-primary' : 'btn-ghost'}`}
            style={classLang !== 'english' ? { color: 'var(--text-primary)', border: '1px solid rgba(148, 163, 184, 0.35)' } : undefined}
            onClick={() => {
              setClassLang('english');
              setVideoError(false);
              setIsPlaying(false);
            }}
          >
            Simple English (Beginner)
          </button>
        </div>
      )}
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1.8fr) minmax(300px, 1fr)',
        gap: 20,
        alignItems: 'start',
      }}
    >
      {/* Left: Video Player + Active Scene Notes */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div
          ref={containerRef}
          className="card"
          style={{ padding: 0, overflow: 'hidden', background: '#04060b' }}
        >
          {videoError ? (
            <div
              style={{
                aspectRatio: '16/9',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 24,
                textAlign: 'center',
                gap: 10,
                color: 'var(--text-secondary)',
              }}
            >
              <AlertCircle size={32} color="var(--accent-amber)" />
              <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                Video stream not found at {activeVideoSrc}
              </div>
              <div style={{ fontSize: '0.85rem', maxWidth: 460 }}>
                You can still browse all 17 chapters, narration transcripts, and code snippets on
                the right.
              </div>
            </div>
          ) : (
            <video
              key={activeVideoSrc}
              ref={videoRef}
              src={activeVideoSrc}
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdate}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onError={() => setVideoError(true)}
              style={{ width: '100%', aspectRatio: '16/9', display: 'block' }}
              crossOrigin="anonymous"
            >
              <track
                kind="captions"
                src={activeVttSrc}
                srcLang="en"
                label="English"
              />
            </video>
          )}

          {/* Custom Controls Bar */}
          <div
            style={{
              padding: '12px 16px',
              background: 'var(--bg-surface)',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <label
                htmlFor="backend-video-select"
                style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}
              >
                Video Mode:
              </label>
              <select
                id="backend-video-select"
                value={videoSource}
                onChange={(e) => {
                  setVideoSource(e.target.value);
                  setVideoError(false);
                  setIsPlaying(false);
                  if (e.target.value !== 'masterclass') {
                    const idx = scenes.findIndex((s) => s.id === e.target.value);
                    if (idx >= 0) setActiveSceneIdx(idx);
                  }
                }}
                style={{
                  padding: '5px 10px',
                  borderRadius: 6,
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                }}
              >
                <option value="masterclass">Full Masterclass (English)</option>
                <option value="masterclass-hinglish">Full Masterclass (Hinglish — Playful)</option>
                <optgroup label={`${lmsClasses.length} LMS Class Recordings`}>
                  {lmsClasses.map((c) => (
                    <option key={c.id} value={c.id}>
                      LMS {String(c.number).padStart(2, '0')}: {c.title}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="17 Module Videos">
                  {scenes.map((s) => (
                    <option key={s.id} value={s.id}>
                      Module {String(s.number).padStart(2, '0')}: {s.title}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
            <input
              type="range"
              aria-label="Seek video"
              min={0}
              max={duration || 100}
              value={currentTime}
              onChange={(e) => handleSeek(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent-emerald)', cursor: 'pointer' }}
            />

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button className="btn btn-primary" style={{ padding: '6px 12px' }} onClick={togglePlay}>
                  {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {/* Speed */}
                <select
                  aria-label="Playback speed"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  style={{
                    background: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 6,
                    padding: '4px 8px',
                    fontSize: '0.8rem',
                  }}
                >
                  {SPEEDS.map((s) => (
                    <option key={s} value={s}>
                      {s}x
                    </option>
                  ))}
                </select>

                {/* Volume */}
                <button className="btn btn-ghost" style={{ padding: 6 }} onClick={toggleMute} aria-label="Toggle mute">
                  {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
                <input
                  type="range"
                  aria-label="Volume"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  style={{ width: 70, accentColor: 'var(--accent-sky)' }}
                />

                <button className="btn btn-ghost" style={{ padding: 6 }} onClick={toggleFullscreen} aria-label="Fullscreen">
                  <Maximize size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Active Chapter or LMS Class Details */}
        {activeLmsClass ? (
          <div className="card">
            <span className="badge badge-sky">{activeLmsClass.moduleRef}</span>
            <h2 style={{ margin: '6px 0 10px 0', fontSize: '1.2rem' }}>{activeLmsClass.title}</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65, fontSize: '0.92rem' }}>
              {activeLmsClass.narration}
            </p>
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--accent-emerald)', fontWeight: 600, marginBottom: 4 }}>
                Short Example:
              </div>
              <pre style={{ background: 'var(--bg-elevated)', padding: 12, borderRadius: 8, overflowX: 'auto', fontSize: '0.82rem' }}>
                {activeLmsClass.codeSnippet}
              </pre>
            </div>
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--accent-sky)', fontWeight: 600, marginBottom: 4 }}>
                Practice Task:
              </div>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {activeLmsClass.task}
              </div>
            </div>
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--accent-amber)', fontWeight: 600, marginBottom: 4 }}>
                Common Mistake to Avoid:
              </div>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {activeLmsClass.commonMistake}
              </div>
            </div>
          </div>
        ) : activeScene && (
          <div className="card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 10,
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              <div>
                <span className="badge badge-sky">Chapter {activeScene.number}</span>
                <h2 style={{ margin: '6px 0 0 0', fontSize: '1.2rem' }}>{activeScene.title}</h2>
              </div>
              <button
                className="btn btn-secondary"
                onClick={() => onJumpToModule(activeScene.moduleRef)}
              >
                <BookOpen size={15} />
                Open Module {activeScene.number}
              </button>
            </div>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65, fontSize: '0.92rem' }}>
              {activeScene.narration}
            </p>
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--accent-amber)', fontWeight: 600, marginBottom: 4 }}>
                Common Mistake to Avoid:
              </div>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {activeScene.commonMistake}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right: 17-Chapter Sidebar + Searchable Transcript */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14, maxHeight: '82vh' }}>
        <div style={{ position: 'relative' }}>
          <Search
            size={15}
            color="var(--text-muted)"
            style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search 17 chapters & transcript..."
            style={{
              width: '100%',
              background: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 8,
              padding: '8px 12px 8px 34px',
              fontSize: '0.85rem',
            }}
          />
        </div>

        <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, paddingRight: 4 }}>
          {filteredScenes.map((scene) => {
            const idx = scenes.findIndex((s) => s.id === scene.id);
            const isActive = idx === activeSceneIdx;
            return (
              <button
                key={scene.id}
                onClick={() => jumpToChapter(idx)}
                style={{
                  textAlign: 'left',
                  background: isActive ? 'var(--accent-emerald-dim)' : 'var(--bg-elevated)',
                  border: `1px solid ${isActive ? 'var(--accent-emerald)' : 'var(--border-subtle)'}`,
                  borderRadius: 9,
                  padding: '10px 12px',
                  cursor: 'pointer',
                  color: 'var(--text-primary)',
                }}
              >
                <div style={{ fontSize: '0.75rem', color: isActive ? 'var(--accent-emerald)' : 'var(--text-muted)', fontWeight: 600 }}>
                  Chapter {scene.number}
                </div>
                <div style={{ fontSize: '0.88rem', fontWeight: 600, marginTop: 2 }}>
                  {scene.title}
                </div>
                {searchQuery && (
                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--text-secondary)',
                      marginTop: 4,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {scene.narration}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
    </>
  );
}
