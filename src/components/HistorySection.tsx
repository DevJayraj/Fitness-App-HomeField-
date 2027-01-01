import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { getSportById } from '../data/sports';
import { WorkoutLogRecord } from '../lib/trainingStore';

interface HistorySectionProps {
  isSignedIn: boolean;
  authReady: boolean;
  loading: boolean;
  logs: WorkoutLogRecord[];
  weeklyGoalMinutes: number;
  onUpdateWeeklyGoal: (minutes: number) => Promise<void>;
  onDeleteLog: (logId: string) => Promise<void>;
  onSignIn: () => void;
  onJumpToWorkouts: () => void;
}

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getMondayStart(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function formatLogDate(date: Date | null): string {
  if (!date) return 'Just now';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function formatSessionType(type: WorkoutLogRecord['sessionType']): string {
  if (type === 'match_sim') return 'Match Sim';
  if (type === 'breathing') return 'Breathing';
  return 'Workout';
}

export function HistorySection({
  isSignedIn,
  authReady,
  loading,
  logs,
  weeklyGoalMinutes,
  onUpdateWeeklyGoal,
  onDeleteLog,
  onSignIn,
  onJumpToWorkouts,
}: HistorySectionProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [goalDraft, setGoalDraft] = useState<string>(String(weeklyGoalMinutes));
  const [editingGoal, setEditingGoal] = useState(false);
  const [savingGoal, setSavingGoal] = useState(false);

  const weeklySummary = useMemo(() => {
    const startOfWeek = getMondayStart(new Date());
    const dailyMinutes = [0, 0, 0, 0, 0, 0, 0];
    let totalMinutes = 0;
    let totalSessions = 0;
    let breathingSessions = 0;
    let totalCalories = 0;

    logs.forEach((log) => {
      const created = log.createdAt || new Date();
      if (created >= startOfWeek) {
        const jsDay = created.getDay();
        const mondayIdx = jsDay === 0 ? 6 : jsDay - 1;
        dailyMinutes[mondayIdx] += log.durationMinutes;
        totalMinutes += log.durationMinutes;
        totalSessions += 1;
        totalCalories += log.estimatedCalories;
        if (log.sessionType === 'breathing') breathingSessions += 1;
      }
    });

    const maxDay = Math.max(30, ...dailyMinutes);
    const goalPercent = Math.min(100, Math.round((totalMinutes / Math.max(15, weeklyGoalMinutes)) * 100));

    return {
      dailyMinutes,
      maxDay,
      totalMinutes,
      totalSessions,
      breathingSessions,
      totalCalories,
      goalPercent,
    };
  }, [logs, weeklyGoalMinutes]);

  const handleSaveGoal = async () => {
    const parsed = Number(goalDraft);
    const clamped = Number.isFinite(parsed) ? Math.min(1200, Math.max(15, Math.round(parsed))) : 180;
    setSavingGoal(true);
    try {
      await onUpdateWeeklyGoal(clamped);
      setGoalDraft(String(clamped));
      setEditingGoal(false);
    } finally {
      setSavingGoal(false);
    }
  };

  return (
    <section id="history" className="py-16 md:py-20 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500 mb-2">
              Conditioning log
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-[#0F172A] leading-none text-balance">
              Training history & weekly goal
            </h2>
            <p className="mt-3 text-[15px] text-slate-600 leading-relaxed">
              Every completed home workout and breathing drill is recorded here so you can build consistent match-level stamina week over week.
            </p>
          </div>

          {isSignedIn && (
            <div className="flex items-center gap-2 shrink-0">
              {!editingGoal ? (
                <button
                  type="button"
                  onClick={() => {
                    setGoalDraft(String(weeklyGoalMinutes));
                    setEditingGoal(true);
                  }}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Weekly goal: <span className="font-mono tabular-nums">{weeklyGoalMinutes} min</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg p-1.5">
                  <input
                    type="number"
                    min={15}
                    max={1200}
                    step={15}
                    value={goalDraft}
                    onChange={(e) => setGoalDraft(e.target.value)}
                    aria-label="Weekly goal in minutes"
                    className="w-20 px-2 py-1 text-xs font-mono tabular-nums border border-slate-200 rounded focus:outline-none focus:border-[#D9480F]"
                  />
                  <span className="text-xs text-slate-500">min</span>
                  <button
                    type="button"
                    disabled={savingGoal}
                    onClick={handleSaveGoal}
                    className="px-3 py-1 rounded bg-[#0F172A] text-white text-xs font-medium hover:bg-slate-800 cursor-pointer disabled:opacity-60"
                  >
                    {savingGoal ? 'Saving' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingGoal(false)}
                    className="px-2 py-1 text-xs text-slate-500 hover:text-[#0F172A] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {!authReady ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 animate-pulse">
            <div className="h-5 w-48 bg-slate-200 rounded mb-4" />
            <div className="h-24 w-full bg-slate-100 rounded" />
          </div>
        ) : !isSignedIn ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h3 className="font-display text-3xl font-bold text-[#0F172A]">
                Save your training sessions across devices
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                You can run every sport workout and breathing drill right away. Sign in with Google to save your completed sessions, weekly minute goal, and sport preferences.
              </p>
            </div>
            <button
              type="button"
              onClick={onSignIn}
              className="px-6 py-3 rounded-lg bg-[#0F172A] text-white text-sm font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        ) : loading ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse" />
              ))}
            </div>
            <div className="h-44 bg-slate-100 rounded-lg animate-pulse" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Summary Metrics + 7-Day Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col justify-between gap-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs text-slate-500">Minutes this week</p>
                    <p className="font-mono text-3xl font-semibold text-[#0F172A] tabular-nums mt-1">
                      {weeklySummary.totalMinutes}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Sessions logged</p>
                    <p className="font-mono text-3xl font-semibold text-[#0F172A] tabular-nums mt-1">
                      {weeklySummary.totalSessions}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Breathing drills</p>
                    <p className="font-mono text-3xl font-semibold text-[#0F172A] tabular-nums mt-1">
                      {weeklySummary.breathingSessions}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Est. kcal</p>
                    <p className="font-mono text-3xl font-semibold text-[#0F172A] tabular-nums mt-1">
                      {weeklySummary.totalCalories}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between text-xs mb-2">
                    <span className="font-medium text-[#0F172A]">Weekly goal progress</span>
                    <span className="font-mono tabular-nums text-slate-600">
                      {weeklySummary.goalPercent}% of {weeklyGoalMinutes} min
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#D9480F] rounded-full transition-all duration-300"
                      style={{ width: `${weeklySummary.goalPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col justify-between">
                <div className="flex items-baseline justify-between mb-6">
                  <h3 className="font-display text-2xl font-bold text-[#0F172A]">
                    This week’s minutes
                  </h3>
                  <span className="text-xs text-slate-500">Mon – Sun</span>
                </div>

                <div className="grid grid-cols-7 gap-3 items-end h-44">
                  {DAY_LABELS.map((day, idx) => {
                    const mins = weeklySummary.dailyMinutes[idx];
                    const heightPct = mins > 0 ? Math.max(10, Math.round((mins / weeklySummary.maxDay) * 100)) : 4;
                    return (
                      <div key={day} className="flex flex-col items-center justify-end h-full gap-2">
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                          {mins > 0 ? `${mins}m` : ''}
                        </span>
                        <div className="w-full flex-1 flex items-end justify-center">
                          <div
                            className={`w-full max-w-[44px] rounded-t-md transition-all duration-300 ${
                              mins > 0 ? 'bg-[#0F172A]' : 'bg-slate-200/80'
                            }`}
                            style={{ height: `${heightPct}%` }}
                            title={`${day}: ${mins} minutes`}
                          />
                        </div>
                        <span className="text-xs text-slate-600">{day}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Session Log Table */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 flex items-baseline justify-between">
                <h3 className="font-display text-2xl font-bold text-[#0F172A]">
                  Recent sessions
                </h3>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {logs.length} total
                </span>
              </div>

              {logs.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <p className="text-base font-semibold text-[#0F172A]">
                    No sessions logged yet
                  </p>
                  <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
                    Complete a sport conditioning workout or a breathing cadence drill to start building your weekly stamina log.
                  </p>
                  <button
                    type="button"
                    onClick={onJumpToWorkouts}
                    className="mt-5 px-5 py-2.5 rounded-lg bg-[#D9480F] text-white text-xs font-semibold hover:bg-[#c2410c] transition-colors cursor-pointer"
                  >
                    Start your first workout
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                        <th className="py-3 px-6">Date</th>
                        <th className="py-3 px-4">Sport</th>
                        <th className="py-3 px-4">Session</th>
                        <th className="py-3 px-4">Type</th>
                        <th className="py-3 px-4 text-right">Duration</th>
                        <th className="py-3 px-4 text-right">Est. kcal</th>
                        <th className="py-3 px-6 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {logs.map((log) => {
                        const sport = getSportById(log.sportId);
                        const isConfirming = confirmDeleteId === log.id;
                        return (
                          <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-3.5 px-6 text-xs text-slate-500 whitespace-nowrap font-mono tabular-nums">
                              {formatLogDate(log.createdAt)}
                            </td>
                            <td className="py-3.5 px-4 font-medium text-[#0F172A] whitespace-nowrap">
                              {sport.name}
                            </td>
                            <td className="py-3.5 px-4 text-slate-700">
                              <div>{log.planTitle}</div>
                              {log.notes && (
                                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{log.notes}</p>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                              {formatSessionType(log.sessionType)}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono text-xs text-[#0F172A] tabular-nums whitespace-nowrap">
                              {log.durationMinutes} min
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                              {log.estimatedCalories}
                            </td>
                            <td className="py-3.5 px-6 text-right whitespace-nowrap">
                              {isConfirming ? (
                                <div className="inline-flex items-center gap-2 text-xs">
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await onDeleteLog(log.id);
                                      setConfirmDeleteId(null);
                                    }}
                                    className="text-red-700 font-semibold hover:underline cursor-pointer"
                                  >
                                    Delete
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="text-slate-500 hover:text-[#0F172A] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(log.id)}
                                  aria-label={`Delete ${log.planTitle}`}
                                  className="p-1.5 text-slate-400 hover:text-red-700 rounded transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
