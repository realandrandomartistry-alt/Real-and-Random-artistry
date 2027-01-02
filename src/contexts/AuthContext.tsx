import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  User,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { AUTHORIZED_ADMIN_EMAIL, auth, googleProvider } from '../lib/firebase';

export const ACCESS_DENIED_MESSAGE =
  'Access Denied. You are not authorized to access this panel.';

const FIREBASE_PROVIDERS_URL =
  'https://console.firebase.google.com/project/supple-glyph-h3zd3/authentication/providers';
const FIREBASE_SETTINGS_URL =
  'https://console.firebase.google.com/project/supple-glyph-h3zd3/authentication/settings';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAuthorizedAdmin: boolean;
  authError: string | null;
  authHint: string | null;
  authActionUrl: string | null;
  authActionLabel: string | null;
  verificationSent: boolean;
  submitting: boolean;
  loginWithEmail: (email: string, password: string) => Promise<boolean>;
  loginWithGoogle: () => Promise<boolean>;
  logout: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function normalizeEmail(email: string | null | undefined): string {
  return (email ?? '').trim().toLowerCase();
}

function isSuperAdminUser(user: User | null): boolean {
  if (!user) return false;
  return (
    normalizeEmail(user.email) === AUTHORIZED_ADMIN_EMAIL &&
    user.emailVerified === true
  );
}

function mapAuthError(error: unknown): {
  message: string;
  hint: string | null;
  actionUrl: string | null;
  actionLabel: string | null;
} {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        message: 'Incorrect email or password.',
        hint: 'Only the single authorized Studio Admin account can sign in.',
        actionUrl: null,
        actionLabel: null,
      };
    case 'auth/invalid-email':
      return {
        message: 'Please enter a valid email address.',
        hint: null,
        actionUrl: null,
        actionLabel: null,
      };
    case 'auth/missing-password':
      return {
        message: 'Please enter your password.',
        hint: null,
        actionUrl: null,
        actionLabel: null,
      };
    case 'auth/user-disabled':
      return {
        message: 'This admin account is currently disabled in Firebase Authentication.',
        hint: null,
        actionUrl: null,
        actionLabel: null,
      };
    case 'auth/network-request-failed':
      return {
        message: 'Network error. Please check your internet connection and try again.',
        hint: null,
        actionUrl: null,
        actionLabel: null,
      };
    case 'auth/too-many-requests':
      return {
        message: 'Too many failed attempts. Please wait a moment and try again.',
        hint: null,
        actionUrl: null,
        actionLabel: null,
      };
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return {
        message: 'Email & password sign-in is turned off for this app.',
        hint: 'Turn on Email/Password in Authentication settings, or tap Continue with Google below to sign in right away.',
        actionUrl: FIREBASE_PROVIDERS_URL,
        actionLabel: 'Open Authentication Settings',
      };
    case 'auth/unauthorized-domain':
      return {
        message: 'This domain is not yet authorized for Google sign-in.',
        hint: `Add "${window.location.hostname}" under Firebase Authentication → Settings → Authorized domains.`,
        actionUrl: FIREBASE_SETTINGS_URL,
        actionLabel: 'Open Authorized Domains',
      };
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return {
        message: 'Sign-in popup was closed before completing.',
        hint: null,
        actionUrl: null,
        actionLabel: null,
      };
    case 'auth/popup-blocked':
      return {
        message: 'Your browser blocked the sign-in popup. Please allow popups and try again.',
        hint: null,
        actionUrl: null,
        actionLabel: null,
      };
    default:
      return {
        message: 'Unable to sign in right now. Please try again.',
        hint: null,
        actionUrl: null,
        actionLabel: null,
      };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authHint, setAuthHint] = useState<string | null>(null);
  const [authActionUrl, setAuthActionUrl] = useState<string | null>(null);
  const [authActionLabel, setAuthActionLabel] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Prevents onAuthStateChanged from racing ahead and signing out before
  // loginWithEmail/loginWithGoogle finishes sending verification or setting messages.
  const authActionInFlightRef = useRef(false);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
    setAuthHint(null);
    setAuthActionUrl(null);
    setAuthActionLabel(null);
    setVerificationSent(false);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (authActionInFlightRef.current) {
        return;
      }

      if (nextUser && !isSuperAdminUser(nextUser)) {
        const isUnverifiedAdmin =
          normalizeEmail(nextUser.email) === AUTHORIZED_ADMIN_EMAIL &&
          !nextUser.emailVerified;

        setAuthError(
          isUnverifiedAdmin
            ? 'Please verify your admin email first.'
            : ACCESS_DENIED_MESSAGE
        );
        setAuthHint(
          isUnverifiedAdmin
            ? `Open the verification link in ${AUTHORIZED_ADMIN_EMAIL}, or sign in with Google below.`
            : null
        );
        setAuthActionUrl(null);
        setAuthActionLabel(null);
        setVerificationSent(false);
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

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      clearAuthError();
      const normalized = normalizeEmail(email);

      if (!normalized || !password) {
        setAuthError('Please enter both your email and password.');
        return false;
      }

      // Immediately reject any email other than the single authorized Super Admin
      // without exposing whether other Firebase accounts exist.
      if (normalized !== AUTHORIZED_ADMIN_EMAIL) {
        setAuthError('Incorrect email or password.');
        setAuthHint('Only the single authorized Studio Admin account can sign in.');
        return false;
      }

      setSubmitting(true);
      authActionInFlightRef.current = true;
      try {
        const credential = await signInWithEmailAndPassword(
          auth,
          normalized,
          password
        );

        if (!isSuperAdminUser(credential.user)) {
          const isUnverifiedAdmin =
            normalizeEmail(credential.user.email) === AUTHORIZED_ADMIN_EMAIL &&
            !credential.user.emailVerified;

          if (isUnverifiedAdmin) {
            try {
              await sendEmailVerification(credential.user);
              setVerificationSent(true);
              setAuthError('Verification email sent.');
              setAuthHint(
                `Open the verification link sent to ${AUTHORIZED_ADMIN_EMAIL}, then sign in again.`
              );
            } catch {
              setAuthError('Please verify your admin email first.');
              setAuthHint(
                `Check ${AUTHORIZED_ADMIN_EMAIL} for a verification email, or tap Continue with Google below.`
              );
            }
          } else {
            setAuthError(ACCESS_DENIED_MESSAGE);
          }
          await signOut(auth);
          setUser(null);
          return false;
        }

        setUser(credential.user);
        setAuthReady(true);
        return true;
      } catch (error) {
        const mapped = mapAuthError(error);
        setAuthError(mapped.message);
        setAuthHint(mapped.hint);
        setAuthActionUrl(mapped.actionUrl);
        setAuthActionLabel(mapped.actionLabel);
        return false;
      } finally {
        authActionInFlightRef.current = false;
        setSubmitting(false);
      }
    },
    [clearAuthError]
  );

  const loginWithGoogle = useCallback(async () => {
    clearAuthError();
    setSubmitting(true);
    authActionInFlightRef.current = true;
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      if (!isSuperAdminUser(credential.user)) {
        await signOut(auth);
        setUser(null);
        setAuthError(ACCESS_DENIED_MESSAGE);
        return false;
      }
      setUser(credential.user);
      setAuthReady(true);
      return true;
    } catch (error) {
      const mapped = mapAuthError(error);
      setAuthError(mapped.message);
      setAuthHint(mapped.hint);
      setAuthActionUrl(mapped.actionUrl);
      setAuthActionLabel(mapped.actionLabel);
      return false;
    } finally {
      authActionInFlightRef.current = false;
      setSubmitting(false);
    }
  }, [clearAuthError]);

  const logout = useCallback(async () => {
    clearAuthError();
    authActionInFlightRef.current = true;
    try {
      await signOut(auth);
    } finally {
      setUser(null);
      authActionInFlightRef.current = false;
    }
  }, [clearAuthError]);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAuthorizedAdmin: isSuperAdminUser(user),
        authError,
        authHint,
        authActionUrl,
        authActionLabel,
        verificationSent,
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
