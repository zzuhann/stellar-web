import {
  User,
  AuthError,
  GoogleAuthProvider,
  signInWithPopup,
  browserPopupRedirectResolver,
  signInAnonymously as firebaseSignInAnonymously,
} from 'firebase/auth';
import { doc, getDoc, runTransaction } from 'firebase/firestore';
import * as Sentry from '@sentry/nextjs';
import { auth, db } from './firebase';
import { User as AppUser } from '@/types';
import { FIREBASE_ERROR_MESSAGES } from '@/constants';

// Google 登入
export async function signInWithGoogle(): Promise<
  { user: User; error: null } | { user: null; error: string }
> {
  const provider = new GoogleAuthProvider();

  try {
    const result = await signInWithPopup(auth, provider, browserPopupRedirectResolver);
    await createUserDocument(result.user);
    return { user: result.user, error: null };
  } catch (error) {
    const authError = error as AuthError;
    const ignoredCodes = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];
    if (!ignoredCodes.includes(authError.code)) {
      Sentry.captureException(error, { tags: { context: 'google_sign_in' } });
    }
    return {
      user: null,
      error: FIREBASE_ERROR_MESSAGES[authError.code] || 'Google 登入失敗',
    };
  }
}

// 匿名登入
export async function signInAnonymously() {
  try {
    const result = await firebaseSignInAnonymously(auth);

    // 在 Firestore 中建立或更新使用者資料
    await createUserDocument(result.user);

    return { user: result.user, error: null };
  } catch (error) {
    const authError = error as AuthError;
    return {
      user: null,
      error: FIREBASE_ERROR_MESSAGES[authError.code] || '匿名登入失敗',
    };
  }
}

// 建立使用者文件
export async function createUserDocument(user: User): Promise<void> {
  const userDocRef = doc(db, 'users', user.uid);
  // Fast path can use the offline cache; only first-time sign-in needs the online transaction.
  if ((await getDoc(userDocRef)).exists()) return;

  // 建立使用者資料
  const userData: Omit<AppUser, 'id'> = {
    email: user.email || '',
    displayName: user.displayName || (user.isAnonymous ? '訪客用戶' : ''),
    photoURL: user.photoURL || '',
    role: 'user', // 預設角色
    createdAt: new Date().toISOString(),
  };

  // Sign-in and onAuthStateChanged both bootstrap; rules deny update, so check-then-create must be atomic.
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(userDocRef);
    if (!snapshot.exists()) transaction.set(userDocRef, userData);
  });
}

// 取得使用者資料
export async function getUserData(uid: string): Promise<AppUser | null> {
  try {
    const userDocRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
      return null;
    }

    return {
      id: uid,
      ...userDoc.data(),
    } as AppUser;
  } catch {
    return null;
  }
}
