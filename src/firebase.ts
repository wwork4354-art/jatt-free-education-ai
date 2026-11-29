import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User,
} from "firebase/auth";
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import firebaseConfig from "../firebase-applet-config.json";
import { CertificateRecord, Language } from "./types/education";
import { getText } from "./utils/localize";

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: Array<{
      providerId?: string | null;
      email?: string | null;
    }>;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("the client is offline")
    ) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

void testConnection();

export async function signInWithGooglePopup(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

function clampStr(val: string, maxLen: number, fallback = "Student"): string {
  const cleaned = val.trim();
  if (!cleaned) return fallback;
  return cleaned.slice(0, maxLen);
}

function sanitizeDocId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 128);
  return cleaned || `doc_${Date.now()}`;
}

export async function syncUserProfile(user: User): Promise<void> {
  const safeUid = sanitizeDocId(user.uid);
  const path = `users/${safeUid}`;
  const userRef = doc(db, "users", safeUid);

  const displayName = clampStr(
    user.displayName || user.email?.split("@")[0] || "Student",
    120,
    "Student"
  );
  const photoURL = user.photoURL ? user.photoURL.slice(0, 500) : "";

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: safeUid,
        displayName,
        ...(photoURL ? { photoURL } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName,
        ...(photoURL ? { photoURL } : {}),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    // Only surface structured FirestoreErrorInfo if online and not an offline/network error
    if (
      error instanceof Error &&
      error.message.toLowerCase().includes("offline")
    ) {
      return;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncCertificateToCloud(
  userId: string,
  cert: CertificateRecord,
  language: Language
): Promise<void> {
  const safeUid = sanitizeDocId(userId);
  const safeCertId = sanitizeDocId(cert.id);
  const path = `users/${safeUid}/certificates/${safeCertId}`;

  try {
    const userRef = doc(db, "users", safeUid);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists() && auth.currentUser) {
      await syncUserProfile(auth.currentUser);
    }

    await setDoc(doc(db, "users", safeUid, "certificates", safeCertId), {
      id: safeCertId,
      ownerId: safeUid,
      studentName: clampStr(cert.studentName, 120, "Student"),
      lessonId: sanitizeDocId(cert.lessonId),
      courseTitle: clampStr(getText(cert.courseTitle, language), 200, "Course"),
      lessonTitle: clampStr(getText(cert.lessonTitle, language), 200, "Lesson"),
      categoryTitle: clampStr(
        getText(cert.categoryTitle, language),
        120,
        "Education"
      ),
      scorePercent: Math.min(100, Math.max(60, Math.round(cert.scorePercent))),
      issuedAt: clampStr(cert.issuedAt, 40, "Today"),
      verificationCode: clampStr(cert.verificationCode, 40, "TP-CERT"),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.toLowerCase().includes("offline")
    ) {
      return;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
