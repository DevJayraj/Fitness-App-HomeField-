import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { ArrowRight, LogOut } from 'lucide-react';
import { BreathingStudio } from './components/BreathingStudio';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HistorySection } from './components/HistorySection';
import { SportArtwork } from './components/SportArtwork';
import { WorkoutStudio } from './components/WorkoutStudio';
import {
  FitnessLevel,
  SPORTS_CATALOG,
  SportId,
  getSportById,
} from './data/sports';
import { auth, googleProvider, testConnection } from './lib/firebase';
import {
  WorkoutLogRecord,
  createWorkoutLog,
  fetchUserProfile,
  fetchWorkoutLogs,
  removeWorkoutLog,
  saveUserPreferences,
} from './lib/trainingStore';

const HERO_IMAGE = '/src/assets/images/hero_athlete_home_1798800554322.jpg';

function HomeFieldApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileExists, setProfileExists] = useState(false);

  const [selectedSportId, setSelectedSportId] = useState<SportId>('football');
  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>('club');
  const [weeklyGoalMinutes, setWeeklyGoalMinutes] = useState<number>(180);

  const [logs, setLogs] = useState<WorkoutLogRecord[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [autoLaunchToken, setAutoLaunchToken] = useState(0);
  const [heroImgError, setHeroImgError] = useState(false);

  const activeSport = getSportById(selectedSportId);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3600);
  }, []);

  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setLogsLoading(true);
        try {
          const [profile, loadedLogs] = await Promise.all([
            fetchUserProfile(nextUser.uid),
            fetchWorkoutLogs(nextUser.uid),
          ]);
          if (profile) {
            setProfileExists(true);
            setSelectedSportId(profile.selectedSportId);
            setFitnessLevel(profile.fitnessLevel);
            setWeeklyGoalMinutes(profile.weeklyGoalMinutes);
          } else {
            setProfileExists(false);
          }
          setLogs(loadedLogs);
        } catch {
          showToast('Could not load saved history right now. Please try refreshing.');
        } finally {
          setLogsLoading(false);
        }
      } else {
        setProfileExists(false);
        setLogs([]);
      }
    });
    return unsubscribe;
  }, [showToast]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      showToast('Sign-in was canceled or blocked by the browser.');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToast('Signed out.');
    } catch {
      showToast('Could not sign out. Please try again.');
    }
  };

  const persistPrefs = async (
    nextSport: SportId,
    nextLevel: FitnessLevel,
    nextGoal: number,
  ) => {
    if (!user) return;
    try {
      await saveUserPreferences(
        user.uid,
        {
          selectedSportId: nextSport,
          fitnessLevel: nextLevel,
          weeklyGoalMinutes: nextGoal,
        },
        !profileExists,
      );
      if (!profileExists) setProfileExists(true);
    } catch {
      showToast('Could not sync preferences to cloud.');
    }
  };

  const handleSelectSport = (sportId: SportId, scrollToPlan = false) => {
    setSelectedSportId(sportId);
    if (user) {
      void persistPrefs(sportId, fitnessLevel, weeklyGoalMinutes);
    }
    if (scrollToPlan) {
      document.getElementById('workouts')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleChangeLevel = (nextLevel: FitnessLevel) => {
    setFitnessLevel(nextLevel);
    if (user) {
      void persistPrefs(selectedSportId, nextLevel, weeklyGoalMinutes);
    }
  };

  const handleUpdateWeeklyGoal = async (nextGoal: number) => {
    setWeeklyGoalMinutes(nextGoal);
    if (user) {
      await persistPrefs(selectedSportId, fitnessLevel, nextGoal);
      showToast(`Weekly goal updated to ${nextGoal} min.`);
    }
  };

  const handleLogWorkout = async (params: {
    sportId: SportId;
    sessionType: 'workout' | 'match_sim';
    planTitle: string;
    durationMinutes: number;
    estimatedCalories: number;
    roundsCompleted: number;
    intensity: FitnessLevel;
    notes?: string;
  }) => {
    if (!user) {
      await handleSignIn();
      return;
    }
    const id = await createWorkoutLog(user.uid, params);
    const optimistic: WorkoutLogRecord = {
      id,
      ownerId: user.uid,
      sportId: params.sportId,
      sessionType: params.sessionType,
      planTitle: params.planTitle,
      durationMinutes: params.durationMinutes,
      estimatedCalories: params.estimatedCalories,
      roundsCompleted: params.roundsCompleted,
      intensity: params.intensity,
      notes: params.notes || undefined,
      createdAt: new Date(),
    };
    setLogs((prev) => [optimistic, ...prev]);
    showToast('Workout saved to your training log.');
  };

  const handleLogBreathing = async (params: {
    sportId: SportId;
    planTitle: string;
    durationMinutes: number;
    roundsCompleted: number;
  }) => {
    if (!user) {
      await handleSignIn();
      return;
    }
    const id = await createWorkoutLog(user.uid, {
      sportId: params.sportId,
      sessionType: 'breathing',
      planTitle: params.planTitle,
      durationMinutes: params.durationMinutes,
      estimatedCalories: Math.max(4, params.durationMinutes * 3),
      roundsCompleted: params.roundsCompleted,
      intensity: fitnessLevel,
    });
    const optimistic: WorkoutLogRecord = {
      id,
      ownerId: user.uid,
      sportId: params.sportId,
      sessionType: 'breathing',
      planTitle: params.planTitle,
      durationMinutes: params.durationMinutes,
      estimatedCalories: Math.max(4, params.durationMinutes * 3),
      roundsCompleted: params.roundsCompleted,
      intensity: fitnessLevel,
      createdAt: new Date(),
    };
    setLogs((prev) => [optimistic, ...prev]);
    showToast('Breathing drill saved to your log.');
  };

  const handleDeleteLog = async (logId: string) => {
    await removeWorkoutLog(logId);
    setLogs((prev) => prev.filter((item) => item.id !== logId));
    showToast('Session removed.');
  };

  const jumpTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const displayName = user?.displayName?.split(' ')[0] || 'Athlete';

  return (
    <div className="min-h-screen bg-[#F6F7F8] text-[#0F172A] flex flex-col">
      {/* Top Bar Contract: strictly 3 zones */}
      <header className="sticky top-0 z-30 bg-[#F6F7F8]/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-2xl font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
          >
            HomeField
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#sports" className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0">
              Sports
            </a>
            <a href="#workouts" className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0">
              Workouts
            </a>
            <a href="#breathing" className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0">
              Breathing
            </a>
            <a href="#history" className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0">
              History
            </a>
          </nav>

          <div className="shrink-0">
            {user ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="max-w-[96px] truncate">{displayName}</span>
                <LogOut className="w-3.5 h-3.5 text-slate-500" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section: balanced 2-col split + 4-col summary strip */}
        <section className="pt-10 pb-14 md:pt-14 md:pb-16">
          <div className="max-w-7xl mx-auto px-5 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center py-2">
                <p className="text-xs font-medium text-slate-500 mb-3">
                  Outdoor sport conditioning · Done at home
                </p>
                <h1 className="font-display text-5xl sm:text-6xl lg:text-[64px] font-bold tracking-tight leading-[0.95] text-[#0F172A] text-balance">
                  Match-day stamina. Trained right at home.
                </h1>
                <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-lg">
                  Pick your outdoor sport and follow structured bodyweight workouts paired with targeted breathing drills engineered to match the lungs, legs, and heart-rate demands of real competition.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      jumpTo('workouts');
                      setAutoLaunchToken((n) => n + 1);
                    }}
                    className="px-6 py-3 rounded-lg bg-[#D9480F] text-white text-sm font-semibold hover:bg-[#c2410c] transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <span>Start {activeSport.name} session</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpTo('sports')}
                    className="px-4 py-3 text-sm font-medium text-[#0F172A] hover:text-[#D9480F] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Browse 8 sports
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative w-full h-72 sm:h-96 lg:h-full min-h-[340px] rounded-2xl overflow-hidden bg-slate-200 border border-slate-200">
                  {!heroImgError ? (
                    <img
                      src={HERO_IMAGE}
                      alt="Athlete performing high-knee conditioning workout at home in sunlit room"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center p-8 text-white">
                      <span className="font-display text-4xl font-bold">HomeField Conditioning</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Full-width 4-column summary strip */}
            <div className="mt-12 pt-8 border-t border-slate-200/80 grid grid-cols-2 md:grid-cols-4 gap-8">
              <div>
                <p className="font-mono text-3xl font-semibold text-[#0F172A] tabular-nums">8</p>
                <p className="text-xs text-slate-600 mt-1">Outdoor sports covered</p>
              </div>
              <div>
                <p className="font-mono text-3xl font-semibold text-[#0F172A] tabular-nums">24</p>
                <p className="text-xs text-slate-600 mt-1">Intensity-scaled plans</p>
              </div>
              <div>
                <p className="font-mono text-3xl font-semibold text-[#0F172A] tabular-nums">16</p>
                <p className="text-xs text-slate-600 mt-1">Sport breathing drills</p>
              </div>
              <div>
                <p className="font-mono text-3xl font-semibold text-[#0F172A] tabular-nums">2m × 2m</p>
                <p className="text-xs text-slate-600 mt-1">Typical floor space needed</p>
              </div>
            </div>
          </div>
        </section>

        {/* Sport Selector Grid */}
        <section id="sports" className="py-16 md:py-20 border-t border-slate-200/80">
          <div className="max-w-7xl mx-auto px-5 md:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-slate-500 mb-2">
                  Choose your discipline
                </p>
                <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-[#0F172A] leading-none text-balance">
                  Select a sport to train for
                </h2>
              </div>
              <p className="text-xs text-slate-500">
                Active: <span className="font-semibold text-[#0F172A]">{activeSport.name}</span> · {activeSport.matchEquivalent}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {SPORTS_CATALOG.map((sport) => {
                const isActive = sport.id === selectedSportId;
                return (
                  <button
                    key={sport.id}
                    type="button"
                    onClick={() => handleSelectSport(sport.id, true)}
                    className={`group text-left bg-white rounded-2xl overflow-hidden border transition-all duration-200 flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9480F] ${
                      isActive
                        ? 'border-[#D9480F] ring-1 ring-[#D9480F]'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <div className="relative">
                      <SportArtwork sport={sport} className="h-44 w-full" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-baseline justify-between gap-2 text-white">
                        <span className="font-display text-2xl font-bold tracking-tight leading-none">
                          {sport.name}
                        </span>
                        {isActive && (
                          <span className="text-[11px] font-semibold tracking-wide text-[#fed7aa]">
                            Selected
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-[#0F172A]">
                          {sport.matchEquivalent}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {sport.primaryFocus[0]} · {sport.primaryFocus[1]}
                        </p>
                      </div>
                      <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                        <span className="font-mono tabular-nums">{sport.heartRateRange}</span>
                        <span>{sport.breathing.length} breath drills</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Active Sport Workout Plan & Live Interval Timer */}
        <WorkoutStudio
          sport={activeSport}
          fitnessLevel={fitnessLevel}
          onChangeLevel={handleChangeLevel}
          isSignedIn={Boolean(user)}
          onLogWorkout={handleLogWorkout}
          onRequireSignIn={handleSignIn}
          onJumpToBreathing={() => jumpTo('breathing')}
          autoLaunchToken={autoLaunchToken}
        />

        {/* Interactive Breathing Cadence Studio */}
        <BreathingStudio
          activeSport={activeSport}
          isSignedIn={Boolean(user)}
          onLogBreathing={handleLogBreathing}
          onRequireSignIn={handleSignIn}
        />

        {/* Cloud-Backed History & Weekly Progress */}
        <HistorySection
          isSignedIn={Boolean(user)}
          authReady={authReady}
          loading={logsLoading}
          logs={logs}
          weeklyGoalMinutes={weeklyGoalMinutes}
          onUpdateWeeklyGoal={handleUpdateWeeklyGoal}
          onDeleteLog={handleDeleteLog}
          onSignIn={handleSignIn}
          onJumpToWorkouts={() => jumpTo('workouts')}
        />
      </main>

      <footer className="border-t border-slate-200/80 py-10 bg-white">
        <div className="max-w-7xl mx-auto px-5 md:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-4">
            <span className="font-display text-lg font-bold text-[#0F172A]">HomeField</span>
            <span>Conditioning for outdoor sports, built for home spaces.</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#sports" className="hover:text-[#0F172A] transition-colors">Sports</a>
            <a href="#workouts" className="hover:text-[#0F172A] transition-colors">Workouts</a>
            <a href="#breathing" className="hover:text-[#0F172A] transition-colors">Breathing</a>
            <a href="#history" className="hover:text-[#0F172A] transition-colors">History</a>
          </div>
        </div>
      </footer>

      {/* Quiet Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-[#0F172A] text-white text-xs font-medium px-4 py-3 rounded-lg shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <HomeFieldApp />
    </ErrorBoundary>
  );
}
