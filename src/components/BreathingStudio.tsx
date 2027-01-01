import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Minus, Pause, Play, Plus, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  BreathingProtocol,
  SPORTS_CATALOG,
  SportId,
  SportProgram,
} from '../data/sports';
import { playBreathCue, playSessionCompleteCue } from '../lib/sound';

interface BreathingStudioProps {
  activeSport: SportProgram;
  isSignedIn: boolean;
  onLogBreathing: (params: {
    sportId: SportId;
    planTitle: string;
    durationMinutes: number;
    roundsCompleted: number;
  }) => Promise<void>;
  onRequireSignIn: () => void;
}

export function BreathingStudio({
  activeSport,
  isSignedIn,
  onLogBreathing,
  onRequireSignIn,
}: BreathingStudioProps) {
  const [filterSportId, setFilterSportId] = useState<SportId | 'all'>(activeSport.id);
  const [selectedProtocolId, setSelectedProtocolId] = useState<string>(
    activeSport.breathing[0].id,
  );
  const [targetCycles, setTargetCycles] = useState<number>(activeSport.breathing[0].defaultCycles);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [phaseIndex, setPhaseIndex] = useState<number>(0);
  const [phaseElapsed, setPhaseElapsed] = useState<number>(0);
  const [completedCycles, setCompletedCycles] = useState<number>(0);
  const [sessionFinished, setSessionFinished] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [saved, setSaved] = useState<boolean>(false);

  const prevActiveSportRef = useRef<SportId>(activeSport.id);
  useEffect(() => {
    if (prevActiveSportRef.current !== activeSport.id) {
      prevActiveSportRef.current = activeSport.id;
      setFilterSportId(activeSport.id);
      const first = activeSport.breathing[0];
      setSelectedProtocolId(first.id);
      setTargetCycles(first.defaultCycles);
      setIsRunning(false);
      setPhaseIndex(0);
      setPhaseElapsed(0);
      setCompletedCycles(0);
      setSessionFinished(false);
      setSaved(false);
    }
  }, [activeSport]);

  const allProtocols = useMemo(
    () => SPORTS_CATALOG.flatMap((s) => s.breathing),
    [],
  );

  const visibleProtocols = useMemo(() => {
    if (filterSportId === 'all') return allProtocols;
    return allProtocols.filter((p) => p.sportId === filterSportId);
  }, [allProtocols, filterSportId]);

  const protocol: BreathingProtocol = useMemo(() => {
    return (
      allProtocols.find((p) => p.id === selectedProtocolId) ||
      activeSport.breathing[0]
    );
  }, [allProtocols, selectedProtocolId, activeSport]);

  const currentPhase = protocol.phases[phaseIndex] || protocol.phases[0];
  const phaseRemaining = Math.max(0, currentPhase.seconds - phaseElapsed);

  const totalCycleSeconds = useMemo(
    () => protocol.phases.reduce((sum, p) => sum + p.seconds, 0),
    [protocol],
  );
  const estimatedMinutes = Math.max(1, Math.round((totalCycleSeconds * targetCycles) / 60));

  const resetSession = useCallback(() => {
    setIsRunning(false);
    setPhaseIndex(0);
    setPhaseElapsed(0);
    setCompletedCycles(0);
    setSessionFinished(false);
    setSaved(false);
  }, []);

  const handleSelectProtocol = (item: BreathingProtocol) => {
    setSelectedProtocolId(item.id);
    setTargetCycles(item.defaultCycles);
    setIsRunning(false);
    setPhaseIndex(0);
    setPhaseElapsed(0);
    setCompletedCycles(0);
    setSessionFinished(false);
    setSaved(false);
  };

  useEffect(() => {
    if (!isRunning || sessionFinished) return;

    const timer = window.setInterval(() => {
      setPhaseElapsed((prev) => {
        const next = prev + 1;
        if (next >= currentPhase.seconds) {
          const nextPhaseIdx = (phaseIndex + 1) % protocol.phases.length;
          if (nextPhaseIdx === 0) {
            const nextCycle = completedCycles + 1;
            setCompletedCycles(nextCycle);
            if (nextCycle >= targetCycles) {
              setIsRunning(false);
              setSessionFinished(true);
              if (soundEnabled) playSessionCompleteCue();
              return currentPhase.seconds;
            }
          }
          setPhaseIndex(nextPhaseIdx);
          if (soundEnabled) {
            playBreathCue(protocol.phases[nextPhaseIdx].label);
          }
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [
    isRunning,
    sessionFinished,
    phaseIndex,
    completedCycles,
    targetCycles,
    currentPhase.seconds,
    protocol.phases,
    soundEnabled,
  ]);

  const handleToggleRun = () => {
    if (sessionFinished) {
      resetSession();
      setIsRunning(true);
      if (soundEnabled) playBreathCue(protocol.phases[0].label);
      return;
    }
    const starting = !isRunning;
    setIsRunning(starting);
    if (starting && phaseElapsed === 0 && soundEnabled) {
      playBreathCue(currentPhase.label);
    }
  };

  const handleSaveDrill = async () => {
    if (!isSignedIn) {
      onRequireSignIn();
      return;
    }
    setSaving(true);
    try {
      await onLogBreathing({
        sportId: protocol.sportId,
        planTitle: protocol.name,
        durationMinutes: estimatedMinutes,
        roundsCompleted: Math.max(1, completedCycles || targetCycles),
      });
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  // Visual ring scale strictly via transform
  const ringScale = !isRunning && phaseElapsed === 0
    ? 0.84
    : currentPhase.label === 'Inhale'
      ? 1.0
      : currentPhase.label === 'Hold'
        ? 1.0
        : currentPhase.label === 'Exhale'
          ? 0.72
          : 0.72;

  const phaseAccent =
    currentPhase.label === 'Inhale'
      ? 'text-[#0D9488]'
      : currentPhase.label === 'Hold'
        ? 'text-[#0F172A]'
        : currentPhase.label === 'Exhale'
          ? 'text-[#D9480F]'
          : 'text-slate-600';

  const circleBorderColor =
    currentPhase.label === 'Inhale'
      ? '#0D9488'
      : currentPhase.label === 'Hold'
        ? '#0F172A'
        : currentPhase.label === 'Exhale'
          ? '#D9480F'
          : '#94A3B8';

  const phaseProgress = currentPhase.seconds > 0
    ? Math.min(1, phaseElapsed / currentPhase.seconds)
    : 0;
  const circumference = 2 * Math.PI * 104;
  const strokeDashoffset = circumference * (1 - phaseProgress);

  return (
    <section id="breathing" className="py-16 md:py-20 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500 mb-2">
              Respiratory conditioning
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-[#0F172A] leading-none text-balance">
              Breathing cadence studio
            </h2>
            <p className="mt-3 text-[15px] text-slate-600 leading-relaxed max-w-xl">
              Control heart rate recovery, clear carbon dioxide faster between sprints, and keep calm under late-match fatigue without stepping onto a field.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start md:self-auto">
            <button
              type="button"
              onClick={() => setFilterSportId(activeSport.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterSportId === activeSport.id
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              {activeSport.name} drills
            </button>
            <button
              type="button"
              onClick={() => setFilterSportId('all')}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterSportId === 'all'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              All 16 protocols
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Guided Breathing Pacer */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 md:p-10 flex flex-col justify-between">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-3xl font-bold text-[#0F172A] tracking-tight">
                  {protocol.name}
                </h3>
                <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">{protocol.patternLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{protocol.whenToUse}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">~{estimatedMinutes} min</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                aria-label={soundEnabled ? 'Mute breathing audio cues' : 'Enable breathing audio cues'}
                className="min-h-[40px] min-w-[40px] px-3 flex items-center gap-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                <span>{soundEnabled ? 'Audio on' : 'Muted'}</span>
              </button>
            </div>

            {/* Concentric Pacer */}
            <div className="my-10 flex flex-col items-center justify-center">
              <div className="relative w-64 h-64 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 240 240" aria-hidden="true">
                  <circle
                    cx="120"
                    cy="120"
                    r="104"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="6"
                  />
                  <circle
                    cx="120"
                    cy="120"
                    r="104"
                    fill="none"
                    stroke={circleBorderColor}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    style={{ transition: 'stroke-dashoffset 0.9s linear, stroke 0.25s ease' }}
                  />
                </svg>

                <div
                  className="absolute w-44 h-44 rounded-full bg-slate-100/90 border border-slate-200/80 flex flex-col items-center justify-center text-center"
                  style={{
                    transform: `scale(${ringScale})`,
                    transition: `transform ${Math.max(0.4, currentPhase.seconds)}s cubic-bezier(0.22, 1, 0.36, 1)`,
                  }}
                >
                  <span className={`text-sm font-semibold tracking-tight ${phaseAccent}`}>
                    {sessionFinished ? 'Complete' : currentPhase.label}
                  </span>
                  <span className="font-mono text-4xl font-semibold text-[#0F172A] tabular-nums mt-0.5">
                    {sessionFinished ? '0' : String(phaseRemaining)}
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono tabular-nums mt-1">
                    Cycle {Math.min(targetCycles, completedCycles + (sessionFinished ? 0 : 1))} / {targetCycles}
                  </span>
                </div>
              </div>

              <p className="mt-5 text-sm text-slate-600 text-center max-w-md min-h-[40px] leading-relaxed">
                {sessionFinished
                  ? `Finished ${targetCycles} steady cycles of ${protocol.name}. Save this drill to track your weekly conditioning.`
                  : currentPhase.instruction}
              </p>

              {/* Phase Cadence Strip */}
              <div className="mt-4 flex items-center justify-center gap-4 text-xs text-slate-500">
                {protocol.phases.map((p, idx) => (
                  <div
                    key={`${p.label}-${idx}`}
                    className={`pb-1 border-b-2 transition-colors ${
                      !sessionFinished && idx === phaseIndex
                        ? 'border-[#D9480F] text-[#0F172A] font-semibold'
                        : 'border-transparent text-slate-500'
                    }`}
                  >
                    {p.label} <span className="font-mono tabular-nums">{p.seconds}s</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Controls */}
            <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 mr-1">Cycles</span>
                <button
                  type="button"
                  disabled={isRunning || targetCycles <= 2}
                  onClick={() => setTargetCycles((c) => Math.max(2, c - 1))}
                  aria-label="Decrease target cycles"
                  className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
                  {targetCycles}
                </span>
                <button
                  type="button"
                  disabled={isRunning || targetCycles >= 20}
                  onClick={() => setTargetCycles((c) => Math.min(20, c + 1))}
                  aria-label="Increase target cycles"
                  className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={resetSession}
                  className="px-3.5 py-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>

                {sessionFinished ? (
                  <button
                    type="button"
                    disabled={saving || saved}
                    onClick={handleSaveDrill}
                    className="px-5 py-2.5 rounded-lg bg-[#0D9488] text-white text-xs font-semibold hover:bg-teal-700 flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {saved ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Saved to history</span>
                      </>
                    ) : (
                      <span>{isSignedIn ? (saving ? 'Saving...' : 'Save drill') : 'Sign in to save'}</span>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleToggleRun}
                    className="px-5 py-2.5 rounded-lg bg-[#D9480F] text-white text-xs font-semibold hover:bg-[#c2410c] flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{isRunning ? 'Pause' : phaseElapsed > 0 ? 'Resume' : 'Start breathing'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: Protocol Picker List */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 flex-1 flex flex-col">
              <div className="flex items-baseline justify-between mb-4">
                <h3 className="font-display text-2xl font-bold text-[#0F172A]">
                  {filterSportId === 'all' ? 'All sport protocols' : `${activeSport.name} protocols`}
                </h3>
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  {visibleProtocols.length} available
                </span>
              </div>

              <div className="divide-y divide-slate-100 max-h-[470px] overflow-y-auto pr-1">
                {visibleProtocols.map((item) => {
                  const isSelected = item.id === protocol.id;
                  const parentSport = SPORTS_CATALOG.find((s) => s.id === item.sportId);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectProtocol(item)}
                      className={`w-full text-left py-4 px-3 -mx-1 rounded-xl transition-colors cursor-pointer ${
                        isSelected ? 'bg-slate-100/90' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <span className={`text-sm font-semibold ${isSelected ? 'text-[#D9480F]' : 'text-[#0F172A]'}`}>
                          {item.name}
                        </span>
                        <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                          {item.patternLabel}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                        {filterSportId === 'all' && parentSport && (
                          <>
                            <span>{parentSport.name}</span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span>{item.defaultCycles} cycles</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.whenToUse}</span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                        {item.matchBenefit}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
