import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { AUTHORIZED_ADMIN_EMAIL, auth, googleProvider } from '../lib/firebase';

export const ACCESS_DENIED_MESSAGE =
  'Access Denied. You are not authorized to access this panel.';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAuthorizedAdmin: boolean;
  authError: string | null;
  authHint: string | null;
  submitting: boolean;
  loginWithEmail: (email: string, password: string) => Promise<boolean>;
  loginWithGoogle: () => Promise<boolean>;
  logout: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isSuperAdminUser(user: User | null): boolean {
  if (!user) return false;
  const email = (user.email ?? '').trim().toLowerCase();
  return email === AUTHORIZED_ADMIN_EMAIL && user.emailVerified === true;
}

function mapAuthError(error: unknown): { message: string; hint: string | null } {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        message: 'Invalid email or password. Please check your credentials.',
        hint: null,
      };
    case 'auth/too-many-requests':
      return {
        message: 'Too many failed attempts. Please wait a moment and try again.',
        hint: null,
      };
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return {
        message: 'Email & password sign-in is not enabled yet for this Firebase project.',
        hint: 'Enable Email/Password in Firebase Console → Authentication → Sign-in method, create realandrandomartistry@gmail.com, and verify the email — or use Sign in with Google below.',
      };
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return {
        message: 'Sign-in popup was closed before completing.',
        hint: null,
      };
    case 'auth/popup-blocked':
      return {
        message: 'Your browser blocked the sign-in popup. Please allow popups and try again.',
        hint: null,
      };
    default:
      return {
        message: 'Unable to sign in right now. Please try again.',
        hint: null,
      };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authHint, setAuthHint] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (nextUser && !isSuperAdminUser(nextUser)) {
        // Immediately reject any non-authorized or unverified account
        setAuthError(ACCESS_DENIED_MESSAGE);
        setAuthHint(
          nextUser.email?.toLowerCase() === AUTHORIZED_ADMIN_EMAIL && !nextUser.emailVerified
            ? 'Please verify the email address realandrandomartistry@gmail.com in Firebase Authentication before signing in.'
            : null
        );
        setUser(null);
        setAuthReady(true);
        try {
          await signOut(auth);
        } catch {
          // Ignore sign-out cleanup error
        }
        return;
      }

      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
    setAuthHint(null);
  }, []);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    setSubmitting(true);
    setAuthError(null);
    setAuthHint(null);
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (!isSuperAdminUser(credential.user)) {
        await signOut(auth);
        setAuthError(ACCESS_DENIED_MESSAGE);
        setAuthHint(
          credential.user.email?.toLowerCase() === AUTHORIZED_ADMIN_EMAIL &&
            !credential.user.emailVerified
            ? 'Verify realandrandomartistry@gmail.com in Firebase Console → Authentication before signing in.'
            : null
        );
        return false;
      }
      setUser(credential.user);
      return true;
    } catch (error) {
      const mapped = mapAuthError(error);
      setAuthError(mapped.message);
      setAuthHint(mapped.hint);
      return false;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const loginWithGoogle = useCallback(async () => {
    setSubmitting(true);
    setAuthError(null);
    setAuthHint(null);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      if (!isSuperAdminUser(credential.user)) {
        await signOut(auth);
        setAuthError(ACCESS_DENIED_MESSAGE);
        return false;
      }
      setUser(credential.user);
      return true;
    } catch (error) {
      const mapped = mapAuthError(error);
      setAuthError(mapped.message);
      setAuthHint(mapped.hint);
      return false;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);
    setAuthHint(null);
    await signOut(auth);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAuthorizedAdmin: isSuperAdminUser(user),
        authError,
        authHint,
        submitting,
        loginWithEmail,
        loginWithGoogle,
        logout,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
