import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  FITNESS_LEVEL_META,
  FitnessLevel,
  ScaledDrillStep,
  SportId,
  SportProgram,
  scaleSportWorkout,
} from '../data/sports';
import {
  playCountdownBeep,
  playRestCue,
  playSessionCompleteCue,
  playWorkStartCue,
} from '../lib/sound';
import { SportArtwork } from './SportArtwork';

interface WorkoutStudioProps {
  sport: SportProgram;
  fitnessLevel: FitnessLevel;
  onChangeLevel: (level: FitnessLevel) => void;
  isSignedIn: boolean;
  onLogWorkout: (params: {
    sportId: SportId;
    sessionType: 'workout' | 'match_sim';
    planTitle: string;
    durationMinutes: number;
    estimatedCalories: number;
    roundsCompleted: number;
    intensity: FitnessLevel;
    notes?: string;
  }) => Promise<void>;
  onRequireSignIn: () => void;
  onJumpToBreathing: () => void;
  autoLaunchToken?: number;
}

interface TimelineSegment {
  drill: ScaledDrillStep;
  roundNumber: number;
  kind: 'work' | 'rest';
  durationSeconds: number;
  label: string;
}

function buildTimeline(drills: ScaledDrillStep[]): TimelineSegment[] {
  const segments: TimelineSegment[] = [];
  drills.forEach((drill) => {
    for (let r = 1; r <= drill.scaledRounds; r += 1) {
      segments.push({
        drill,
        roundNumber: r,
        kind: 'work',
        durationSeconds: drill.scaledWorkSeconds,
        label: 'Work',
      });
      if (drill.scaledRestSeconds > 0) {
        segments.push({
          drill,
          roundNumber: r,
          kind: 'rest',
          durationSeconds: drill.scaledRestSeconds,
          label: 'Recover',
        });
      }
    }
  });
  return segments;
}

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function WorkoutStudio({
  sport,
  fitnessLevel,
  onChangeLevel,
  isSignedIn,
  onLogWorkout,
  onRequireSignIn,
  onJumpToBreathing,
  autoLaunchToken = 0,
}: WorkoutStudioProps) {
  const scaled = useMemo(() => scaleSportWorkout(sport, fitnessLevel), [sport, fitnessLevel]);
  const timeline = useMemo(() => buildTimeline(scaled.drills), [scaled.drills]);

  const [playerOpen, setPlayerOpen] = useState(false);
  const [segmentIndex, setSegmentIndex] = useState(0);
  const [secondsRemaining, setSecondsRemaining] = useState(timeline[0]?.durationSeconds || 30);
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [completed, setCompleted] = useState(false);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const launchPlayer = useCallback(() => {
    setSegmentIndex(0);
    setSecondsRemaining(timeline[0]?.durationSeconds || 30);
    setCompleted(false);
    setSaved(false);
    setNotes('');
    setIsRunning(true);
    setPlayerOpen(true);
    if (soundEnabled) playWorkStartCue();
  }, [timeline, soundEnabled]);

  useEffect(() => {
    if (autoLaunchToken > 0) {
      launchPlayer();
    }
  }, [autoLaunchToken, launchPlayer]);

  // Reset player if user swaps sport or level while closed
  useEffect(() => {
    if (!playerOpen) {
      setSegmentIndex(0);
      setSecondsRemaining(timeline[0]?.durationSeconds || 30);
      setCompleted(false);
      setSaved(false);
      setIsRunning(false);
    }
  }, [sport.id, fitnessLevel, timeline, playerOpen]);

  const activeSegment = timeline[segmentIndex] || timeline[0];
  const nextSegment = timeline[segmentIndex + 1];

  const completedRoundsCount = useMemo(() => {
    const workSegmentsPassed = timeline
      .slice(0, completed ? timeline.length : segmentIndex + (activeSegment?.kind === 'rest' ? 1 : 0))
      .filter((s) => s.kind === 'work').length;
    return Math.max(1, workSegmentsPassed);
  }, [timeline, segmentIndex, completed, activeSegment]);

  const elapsedTotalSeconds = useMemo(() => {
    if (completed) return scaled.totalSeconds;
    const past = timeline.slice(0, segmentIndex).reduce((sum, s) => sum + s.durationSeconds, 0);
    const currentElapsed = activeSegment
      ? Math.max(0, activeSegment.durationSeconds - secondsRemaining)
      : 0;
    return past + currentElapsed;
  }, [timeline, segmentIndex, activeSegment, secondsRemaining, completed, scaled.totalSeconds]);

  useEffect(() => {
    if (!playerOpen || !isRunning || completed) return;

    const timer = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 4 && prev > 1 && soundEnabled) {
          playCountdownBeep();
        }
        if (prev <= 1) {
          const nextIdx = segmentIndex + 1;
          if (nextIdx >= timeline.length) {
            setIsRunning(false);
            setCompleted(true);
            if (soundEnabled) playSessionCompleteCue();
            return 0;
          }
          setSegmentIndex(nextIdx);
          if (soundEnabled) {
            if (timeline[nextIdx].kind === 'work') playWorkStartCue();
            else playRestCue();
          }
          return timeline[nextIdx].durationSeconds;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [playerOpen, isRunning, completed, segmentIndex, timeline, soundEnabled]);

  const handleJump = (delta: number) => {
    const nextIdx = Math.min(timeline.length - 1, Math.max(0, segmentIndex + delta));
    setSegmentIndex(nextIdx);
    setSecondsRemaining(timeline[nextIdx].durationSeconds);
    setCompleted(false);
  };

  const handleFinishEarly = () => {
    setIsRunning(false);
    setCompleted(true);
    if (soundEnabled) playSessionCompleteCue();
  };

  const handleResetPlayer = () => {
    setIsRunning(false);
    setCompleted(false);
    setSaved(false);
    setSegmentIndex(0);
    setSecondsRemaining(timeline[0]?.durationSeconds || 30);
  };

  const handleSaveWorkout = async () => {
    if (!isSignedIn) {
      onRequireSignIn();
      return;
    }
    const loggedMinutes = Math.max(1, Math.round(elapsedTotalSeconds / 60));
    const proportionalCalories = Math.max(
      10,
      Math.round((loggedMinutes / Math.max(1, scaled.totalMinutes)) * scaled.estimatedCalories),
    );
    setSaving(true);
    try {
      await onLogWorkout({
        sportId: sport.id,
        sessionType: fitnessLevel === 'match' ? 'match_sim' : 'workout',
        planTitle: `${sport.name} — ${FITNESS_LEVEL_META[fitnessLevel].label} Match Plan`,
        durationMinutes: loggedMinutes,
        estimatedCalories: proportionalCalories,
        roundsCompleted: completedRoundsCount,
        intensity: fitnessLevel,
        notes: notes.trim(),
      });
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  const segmentProgress = activeSegment?.durationSeconds
    ? Math.min(1, (activeSegment.durationSeconds - secondsRemaining) / activeSegment.durationSeconds)
    : 0;
  const circumference = 2 * Math.PI * 96;
  const dashOffset = circumference * (1 - segmentProgress);

  return (
    <section id="workouts" className="py-16 md:py-20 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        {/* Top Sport Header + Level Selector */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500 mb-2">
              Active training plan · {sport.matchEquivalent}
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-[#0F172A] leading-none text-balance">
              {sport.name} home conditioning
            </h2>
            <p className="mt-3 text-[15px] text-slate-600 leading-relaxed">
              {sport.homeSummary}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              {(['rookie', 'club', 'match'] as FitnessLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onChangeLevel(lvl)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    fitnessLevel === lvl
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {FITNESS_LEVEL_META[lvl].label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={launchPlayer}
              className="px-5 py-2.5 rounded-lg bg-[#D9480F] text-white text-sm font-semibold hover:bg-[#c2410c] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Start guided workout</span>
            </button>
          </div>
        </div>

        {/* Live Interactive Player (when launched) */}
        {playerOpen && (
          <div className="mb-10 bg-[#0F172A] text-white rounded-2xl p-6 md:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
              <div>
                <p className="text-xs text-slate-300">
                  {sport.name} · {FITNESS_LEVEL_META[fitnessLevel].label} tier ·{' '}
                  <span className="font-mono tabular-nums">
                    {formatClock(elapsedTotalSeconds)} / {formatClock(scaled.totalSeconds)}
                  </span>
                </p>
                <h3 className="font-display text-3xl font-bold tracking-tight mt-0.5">
                  {completed ? 'Session complete' : activeSegment.drill.name}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSoundEnabled((s) => !s)}
                  aria-label={soundEnabled ? 'Mute workout chimes' : 'Enable workout chimes'}
                  className="min-h-[40px] px-3 rounded-lg border border-white/15 text-xs font-medium text-slate-200 hover:bg-white/10 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  <span>{soundEnabled ? 'Audio on' : 'Muted'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsRunning(false);
                    setPlayerOpen(false);
                  }}
                  aria-label="Close workout player"
                  className="w-10 h-10 rounded-lg border border-white/15 text-slate-200 hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {!completed ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-8">
                {/* Timer Dial */}
                <div className="lg:col-span-5 flex flex-col items-center">
                  <div className="relative w-56 h-56 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 220 220" aria-hidden="true">
                      <circle cx="110" cy="110" r="96" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="8" />
                      <circle
                        cx="110"
                        cy="110"
                        r="96"
                        fill="none"
                        stroke={activeSegment.kind === 'work' ? '#D9480F' : '#0D9488'}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        style={{ transition: 'stroke-dashoffset 0.9s linear' }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span
                        className={`text-xs font-semibold tracking-wide ${
                          activeSegment.kind === 'work' ? 'text-[#fb923c]' : 'text-[#2dd4bf]'
                        }`}
                      >
                        {activeSegment.label}
                      </span>
                      <span className="font-mono text-5xl font-semibold tabular-nums mt-1">
                        {formatClock(secondsRemaining)}
                      </span>
                      <span className="text-xs text-slate-300 font-mono tabular-nums mt-1.5">
                        Round {activeSegment.roundNumber} / {activeSegment.drill.scaledRounds}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Cue & Controls */}
                <div className="lg:col-span-7 flex flex-col gap-6">
                  <div>
                    <p className="text-xs text-slate-400 mb-1">
                      {activeSegment.drill.phase} · {activeSegment.drill.bodyTarget}
                    </p>
                    <p className="text-lg text-white leading-relaxed">
                      {activeSegment.kind === 'work'
                        ? activeSegment.drill.cue
                        : 'Hands on hips or loose by your sides. Slow nasal inhale, long relaxed exhale to drop heart rate before the next surge.'}
                    </p>
                    <p className="mt-3 text-xs text-slate-400">
                      Match equivalent: {activeSegment.drill.matchMoment}
                    </p>
                    {nextSegment && (
                      <p className="mt-4 text-xs text-slate-300 border-t border-white/10 pt-3">
                        Up next: {nextSegment.kind === 'work' ? nextSegment.drill.name : 'Active recovery'}{' '}
                        <span className="font-mono tabular-nums">({nextSegment.durationSeconds}s)</span>
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleJump(-1)}
                      disabled={segmentIndex === 0}
                      aria-label="Previous interval"
                      className="h-11 w-11 rounded-lg border border-white/15 flex items-center justify-center hover:bg-white/10 disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsRunning((r) => !r)}
                      className="h-11 px-6 rounded-lg bg-[#D9480F] hover:bg-[#c2410c] text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      <span>{isRunning ? 'Pause' : 'Resume'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleJump(1)}
                      disabled={segmentIndex >= timeline.length - 1}
                      aria-label="Skip interval"
                      className="h-11 w-11 rounded-lg border border-white/15 flex items-center justify-center hover:bg-white/10 disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={handleResetPlayer}
                      className="h-11 px-4 rounded-lg border border-white/15 text-xs font-medium text-slate-200 hover:bg-white/10 flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restart</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleFinishEarly}
                      className="h-11 px-4 rounded-lg border border-white/15 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors cursor-pointer ml-auto"
                    >
                      Finish & log
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="pt-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                <div className="md:col-span-7">
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div>
                      <p className="text-xs text-slate-400">Time trained</p>
                      <p className="font-mono text-2xl font-semibold tabular-nums mt-1">
                        {Math.max(1, Math.round(elapsedTotalSeconds / 60))} min
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Rounds done</p>
                      <p className="font-mono text-2xl font-semibold tabular-nums mt-1">
                        {completedRoundsCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Est. burn</p>
                      <p className="font-mono text-2xl font-semibold tabular-nums mt-1">
                        {Math.max(
                          10,
                          Math.round(
                            (Math.max(1, Math.round(elapsedTotalSeconds / 60)) / Math.max(1, scaled.totalMinutes)) *
                              scaled.estimatedCalories,
                          ),
                        )}{' '}
                        kcal
                      </p>
                    </div>
                  </div>

                  <label htmlFor="session-note" className="block text-xs text-slate-300 mb-2">
                    Quick reflection note (optional)
                  </label>
                  <textarea
                    id="session-note"
                    value={notes}
                    maxLength={300}
                    rows={2}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="How did your legs and breathing recover between surges?"
                    className="w-full rounded-lg bg-white/10 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#D9480F]"
                  />
                </div>

                <div className="md:col-span-5 flex flex-col gap-3">
                  <button
                    type="button"
                    disabled={saving || saved}
                    onClick={handleSaveWorkout}
                    className="w-full py-3 rounded-lg bg-[#D9480F] hover:bg-[#c2410c] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-70"
                  >
                    {saved ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Logged to your history</span>
                      </>
                    ) : (
                      <span>{isSignedIn ? (saving ? 'Saving session...' : 'Save workout to history') : 'Sign in to save workout'}</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlayerOpen(false);
                      onJumpToBreathing();
                    }}
                    className="w-full py-3 rounded-lg border border-white/20 text-white text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    Cool down with breathing drill
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Sport Match Equivalent Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Visual Card + Match Equivalence Table */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
            <SportArtwork sport={sport} className="h-52 w-full shrink-0" />
            <div className="p-6 flex-1 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {sport.energySystem}
                </p>
                <div className="grid grid-cols-2 gap-4 mt-4 pb-5 border-b border-slate-100">
                  <div>
                    <p className="text-xs text-slate-500">Plan duration</p>
                    <p className="font-mono text-xl font-semibold text-[#0F172A] tabular-nums mt-0.5">
                      {scaled.totalMinutes} min
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Est. burn</p>
                    <p className="font-mono text-xl font-semibold text-[#0F172A] tabular-nums mt-0.5">
                      {scaled.estimatedCalories} kcal
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Heart-rate zone</p>
                    <p className="font-mono text-sm font-medium text-[#0F172A] tabular-nums mt-1">
                      {sport.heartRateRange}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Space needed</p>
                    <p className="text-sm font-medium text-[#0F172A] mt-1">
                      {sport.spaceNeeded}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3.5">
                  <p className="text-xs font-semibold text-[#0F172A]">
                    How this mirrors real play
                  </p>
                  {sport.matchStats.map((stat) => (
                    <div key={stat.label} className="text-xs leading-relaxed">
                      <p className="font-medium text-[#0F172A]">{stat.label}</p>
                      <p className="text-slate-500">
                        {stat.outdoorDemand} → {stat.homeReplication}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={onJumpToBreathing}
                className="w-full py-2.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Open {sport.name} breathing drills
              </button>
            </div>
          </div>

          {/* Right: Complete Drill Sequence Table */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-5 border-b border-slate-100">
              <div>
                <h3 className="font-display text-2xl font-bold text-[#0F172A]">
                  Session structure ({FITNESS_LEVEL_META[fitnessLevel].label})
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {FITNESS_LEVEL_META[fitnessLevel].subtitle} · {scaled.totalIntervals} total rounds · Equipment: {sport.equipment}
                </p>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {scaled.drills.length} drills
              </span>
            </div>

            <div className="divide-y divide-slate-100 flex-1">
              {scaled.drills.map((drill, idx) => (
                <div
                  key={drill.id}
                  className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-start"
                >
                  <div className="md:col-span-7">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xs text-slate-400 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h4 className="text-sm font-semibold text-[#0F172A]">
                        {drill.name}
                      </h4>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 pl-6">
                      {drill.phase} · {drill.bodyTarget} · Mirrors: {drill.matchMoment}
                    </p>
                    <p className="text-xs text-slate-600 mt-1.5 pl-6 leading-relaxed">
                      {drill.cue}
                    </p>
                  </div>

                  <div className="md:col-span-5 pl-6 md:pl-0 md:text-right flex md:flex-col items-center md:items-end justify-between gap-1">
                    <span className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                      {drill.scaledWorkSeconds}s work / {drill.scaledRestSeconds}s rest
                    </span>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {drill.scaledRounds} {drill.scaledRounds === 1 ? 'round' : 'rounds'}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-slate-500">
                Includes synthesized audio chimes for countdowns and work-to-rest switches.
              </p>
              <button
                type="button"
                onClick={launchPlayer}
                className="px-5 py-2.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800 transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Launch timer</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
