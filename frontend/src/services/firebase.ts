import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported, logEvent, type Analytics } from 'firebase/analytics';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type Auth,
} from 'firebase/auth';
import { doc, getFirestore, serverTimestamp, setDoc, type Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || '',
};

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let firestoreInstance: Firestore | null = null;
let analyticsInstance: Analytics | null = null;

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
}

export function getFirebaseProjectId(): string {
  return firebaseConfig.projectId || 'not-configured';
}

export function initFirebaseServices() {
  if (!isFirebaseConfigured()) {
    return { app: null, auth: null, db: null, analytics: null };
  }
  if (!appInstance) {
    appInstance = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    authInstance = getAuth(appInstance);
    firestoreInstance = getFirestore(appInstance);
    if (typeof window !== 'undefined') {
      isAnalyticsSupported()
        .then((supported) => {
          if (supported && appInstance) {
            analyticsInstance = getAnalytics(appInstance);
          }
        })
        .catch(() => {});
    }
  }
  return { app: appInstance, auth: authInstance, db: firestoreInstance, analytics: analyticsInstance };
}

export async function firebaseTherapistSignIn(email: string, password: string) {
  const { auth } = initFirebaseServices();
  if (!auth) return null;
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function firebaseTherapistRegister(email: string, password: string, displayName: string) {
  const { auth } = initFirebaseServices();
  if (!auth) return null;
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName });
  return cred.user;
}

export async function firebaseTherapistLogout() {
  const { auth } = initFirebaseServices();
  if (!auth) return;
  await signOut(auth).catch(() => {});
}

export async function firebaseGoogleSignIn(): Promise<{
  email: string;
  name: string;
  uid: string;
  photoUrl?: string;
}> {
  const { auth } = initFirebaseServices();
  if (!auth) {
    throw new Error('Firebase is not configured in this environment.');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    return {
      email: user.email || '',
      name: user.displayName || user.email?.split('@')[0] || 'Therapist',
      uid: user.uid,
      photoUrl: user.photoURL || undefined,
    };
  } catch (err: any) {
    const code = err?.code || '';
    if (code === 'auth/unauthorized-domain') {
      throw new Error(
        `Add "${window.location.hostname}" to Firebase Console -> Authentication -> Settings -> Authorized domains.`
      );
    }
    if (code === 'auth/operation-not-allowed') {
      throw new Error(
        'Enable Google Sign-In provider inside Firebase Console (project spark-a73bb) -> Authentication -> Sign-in method.'
      );
    }
    if (code === 'auth/popup-closed-by-user') {
      throw new Error('Google sign-in popup was closed before finishing.');
    }
    throw new Error(err?.message || 'Google sign-in failed.');
  }
}

/**
 * Sync pseudonymous session state to Cloud Firestore (optional cloud integration).
 * Strictly omits child names, audio, or video data.
 */
export async function syncPseudonymousSessionToFirestore(session: {
  id: string;
  participant_id: string;
  active_objective_id: string;
  status: string;
  mode: string;
  current_question_index: number;
  current_difficulty: number;
  current_assistance_level: number;
  break_count: number;
}) {
  const { db, analytics } = initFirebaseServices();
  if (!db) return false;
  try {
    await setDoc(
      doc(db, 'sessions_pseudonymous', session.id),
      {
        sessionId: session.id,
        participantId: session.participant_id,
        objectiveId: session.active_objective_id,
        status: session.status,
        mode: session.mode,
        questionIndex: session.current_question_index,
        difficulty: session.current_difficulty,
        assistanceLevel: session.current_assistance_level,
        breakCount: session.break_count,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    if (analytics) {
      logEvent(analytics, 'session_sync', { objective_id: session.active_objective_id, status: session.status });
    }
    return true;
  } catch {
    // Graceful fallback if Firestore security rules or offline connectivity block writes
    return false;
  }
}
