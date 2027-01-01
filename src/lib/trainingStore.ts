import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { FitnessLevel, SportId } from '../data/sports';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreErrors';

export type SessionType = 'workout' | 'breathing' | 'match_sim';

export interface UserProfileRecord {
  ownerId: string;
  selectedSportId: SportId;
  fitnessLevel: FitnessLevel;
  weeklyGoalMinutes: number;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface WorkoutLogRecord {
  id: string;
  ownerId: string;
  sportId: SportId;
  sessionType: SessionType;
  planTitle: string;
  durationMinutes: number;
  estimatedCalories: number;
  roundsCompleted: number;
  intensity: FitnessLevel;
  notes?: string;
  createdAt: Date | null;
}

const VALID_SPORTS = new Set<SportId>([
  'football',
  'basketball',
  'tennis',
  'boxing',
  'running',
  'cricket',
  'swimming',
  'rugby',
]);

const VALID_LEVELS = new Set<FitnessLevel>(['rookie', 'club', 'match']);

const VALID_SESSION_TYPES = new Set<SessionType>(['workout', 'breathing', 'match_sim']);

const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

function toDateOrNull(val: unknown): Date | null {
  if (val instanceof Timestamp) return val.toDate();
  if (val instanceof Date) return val;
  return null;
}

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function sanitizeText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export async function fetchUserProfile(uid: string): Promise<UserProfileRecord | null> {
  if (!uid || !ID_PATTERN.test(uid)) return null;
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      ownerId: String(data.ownerId || uid),
      selectedSportId: VALID_SPORTS.has(data.selectedSportId) ? data.selectedSportId : 'football',
      fitnessLevel: VALID_LEVELS.has(data.fitnessLevel) ? data.fitnessLevel : 'club',
      weeklyGoalMinutes: clampNumber(Number(data.weeklyGoalMinutes || 180), 15, 1200),
      createdAt: toDateOrNull(data.createdAt),
      updatedAt: toDateOrNull(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserPreferences(
  uid: string,
  prefs: {
    selectedSportId: SportId;
    fitnessLevel: FitnessLevel;
    weeklyGoalMinutes: number;
  },
  isNew: boolean,
): Promise<void> {
  if (!uid || !ID_PATTERN.test(uid)) return;
  const safeSport: SportId = VALID_SPORTS.has(prefs.selectedSportId) ? prefs.selectedSportId : 'football';
  const safeLevel: FitnessLevel = VALID_LEVELS.has(prefs.fitnessLevel) ? prefs.fitnessLevel : 'club';
  const safeGoal = clampNumber(prefs.weeklyGoalMinutes, 15, 1200);
  const path = `users/${uid}`;

  try {
    if (isNew) {
      await setDoc(doc(db, 'users', uid), {
        ownerId: uid,
        selectedSportId: safeSport,
        fitnessLevel: safeLevel,
        weeklyGoalMinutes: safeGoal,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid), {
        selectedSportId: safeSport,
        fitnessLevel: safeLevel,
        weeklyGoalMinutes: safeGoal,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function fetchWorkoutLogs(uid: string): Promise<WorkoutLogRecord[]> {
  if (!uid || !ID_PATTERN.test(uid)) return [];
  const path = 'workoutLogs';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(100));
    const snap = await getDocs(q);
    const items: WorkoutLogRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId || uid),
        sportId: VALID_SPORTS.has(data.sportId) ? data.sportId : 'football',
        sessionType: VALID_SESSION_TYPES.has(data.sessionType) ? data.sessionType : 'workout',
        planTitle: String(data.planTitle || 'Conditioning Session'),
        durationMinutes: clampNumber(Number(data.durationMinutes || 1), 1, 180),
        estimatedCalories: clampNumber(Number(data.estimatedCalories || 0), 0, 2000),
        roundsCompleted: clampNumber(Number(data.roundsCompleted || 1), 1, 40),
        intensity: VALID_LEVELS.has(data.intensity) ? data.intensity : 'club',
        notes: typeof data.notes === 'string' && data.notes.length > 0 ? data.notes : undefined,
        createdAt: toDateOrNull(data.createdAt),
      };
    });

    items.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createWorkoutLog(
  uid: string,
  payload: {
    sportId: SportId;
    sessionType: SessionType;
    planTitle: string;
    durationMinutes: number;
    estimatedCalories: number;
    roundsCompleted: number;
    intensity: FitnessLevel;
    notes?: string;
  },
): Promise<string> {
  if (!uid || !ID_PATTERN.test(uid)) {
    throw new Error('User must be signed in to log sessions.');
  }
  const safeSport: SportId = VALID_SPORTS.has(payload.sportId) ? payload.sportId : 'football';
  const safeType: SessionType = VALID_SESSION_TYPES.has(payload.sessionType) ? payload.sessionType : 'workout';
  const safeLevel: FitnessLevel = VALID_LEVELS.has(payload.intensity) ? payload.intensity : 'club';
  const safeTitle = sanitizeText(payload.planTitle, 100);
  const safeDuration = clampNumber(payload.durationMinutes, 1, 180);
  const safeCalories = clampNumber(payload.estimatedCalories, 0, 2000);
  const safeRounds = clampNumber(payload.roundsCompleted, 1, 40);
  const safeNotes = payload.notes ? sanitizeText(payload.notes, 300) : '';

  const docData: Record<string, unknown> = {
    ownerId: uid,
    sportId: safeSport,
    sessionType: safeType,
    planTitle: safeTitle.length >= 2 ? safeTitle : 'Home Session',
    durationMinutes: safeDuration,
    estimatedCalories: safeCalories,
    roundsCompleted: safeRounds,
    intensity: safeLevel,
    createdAt: serverTimestamp(),
  };

  if (safeNotes.length > 0) {
    docData.notes = safeNotes;
  }

  const path = 'workoutLogs';
  try {
    const ref = await addDoc(collection(db, path), docData);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeWorkoutLog(logId: string): Promise<void> {
  if (!logId || !ID_PATTERN.test(logId)) return;
  const path = `workoutLogs/${logId}`;
  try {
    await deleteDoc(doc(db, 'workoutLogs', logId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
