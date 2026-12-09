import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import * as Api from '../services/ApiService';

/** @typedef {import('../types').AuthState} AuthState */
/** @typedef {import('../types').Session} Session */
/** @typedef {import('../types').Credentials} Credentials */
/** @typedef {import('../types').Registration} Registration */

const AuthContext = createContext(/** @type {AuthState | null} */ (null));

/** @param {import('../types').ChildrenProps} props @returns {import('react').JSX.Element} */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(/** @type {Session | null} */ (null));
  const [notice, setNotice] = useState(/** @type {string | null} */ (null));

  /** @type {(values: Credentials) => Promise<void>} */
  const signIn = useCallback(async (values) => {
    const next = await Api.login(values);
    setNotice(null);
    setSession(next);
  }, []);

  /** @type {(values: Registration) => Promise<void>} */
  const register = useCallback(async (values) => {
    const next = await Api.register(values);
    setNotice(null);
    setSession(next);
  }, []);

  const signOut = useCallback(() => {
    setNotice(null);
    setSession(null);
  }, []);

  const accessToken = session?.access_token;
  const expiresIn = session?.expires_in;
  const tokenRef = useRef(/** @type {string | undefined} */ (undefined));

  useEffect(() => {
    tokenRef.current = accessToken;
  }, [accessToken]);

  /** @type {(name: string) => Promise<void>} */
  const updateName = useCallback(
    async (name) => {
      if (!accessToken) throw new Error('Ubah profil membutuhkan sesi pengguna.');
      const user = await Api.updateProfile(name, accessToken);
      setSession((current) =>
        current?.access_token === accessToken ? { ...current, user } : current,
      );
    },
    [accessToken],
  );

  useEffect(
    () =>
      Api.onUnauthorized((rejectedToken) => {
        // Abaikan 401 dari token lama agar sesi yang baru dibuat tidak ikut dihapus.
        if (rejectedToken !== tokenRef.current) return;
        setNotice('Sesi sudah berakhir. Silakan masuk kembali.');
        setSession(null);
      }),
    [],
  );

  useEffect(() => {
    if (!accessToken || expiresIn === undefined) return;
    const timer = setTimeout(() => {
      setNotice('Sesi sudah berakhir. Silakan masuk kembali.');
      setSession(null);
    }, expiresIn * 1000);
    return () => clearTimeout(timer);
  }, [accessToken, expiresIn]);

  return (
    <AuthContext.Provider value={{ session, notice, signIn, register, updateName, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

/** @returns {AuthState} */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth harus dipakai di dalam AuthProvider.');
  return context;
}
