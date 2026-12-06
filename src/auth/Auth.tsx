import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect
} from 'react';
import { AppState, Platform, ActivityIndicator, Alert } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const url = (process.env.EXPO_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';
const STORAGE_KEY = 'patristic_mystic_session_v1';
const nativeStorage = Platform.OS === 'ios' || Platform.OS === 'android';

export type Session = {
  access_token: string;
  user: { id: string; email?: string };
};

type FullSession = Session & {
  refresh_token: string;
  expires_at: number;
};

export const configured = !!(url && key);

let active: FullSession | null = null;
let storageQueue = Promise.resolve();

export const accessToken = () => active?.access_token;
export const activeUserId = () => active?.user.id;

function saveToken(token: string | null) {
  const operation = storageQueue.then(async () => {
    if (!nativeStorage) return;
    if (token) {
      await SecureStore.setItemAsync(STORAGE_KEY, token, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY
      });
    } else {
      await SecureStore.deleteItemAsync(STORAGE_KEY);
    }
  });
  storageQueue = operation.catch(() => {});
  return operation;
}

export async function api(
  path: string,
  method = 'GET',
  body?: unknown,
  token?: string
) {
  if (!configured) {
    throw new Error('Account service is not configured.');
  }

  const controller = new AbortController();
  // Bound slow reads and beta community actions. A timed-out write is not
  // assumed to have failed; the caller must refresh before trying again.
  const deadline = path.startsWith('/auth/') ? 12000 : method === 'GET' || path.startsWith('/rest/v1/sanctuary_entries') || path.startsWith('/rest/v1/pm_circle_') || path.startsWith('/rest/v1/pm_fellowship_') ? 20000 : undefined;
  const timeout = deadline === undefined ? undefined : setTimeout(() => controller.abort(), deadline);

  try {
    const res = await fetch(url + path, {
      method,
      signal: controller.signal,
      headers: {
        apikey: key,
        Authorization: `Bearer ${token || key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation'
      },
      ...(body === undefined ? {} : {
        body: JSON.stringify(body)
      })
    });

    const raw = await res.text();
    let data: any;

    try {
      data = raw ? JSON.parse(raw) : null;
    } catch {
      throw new Error('Unexpected server response.');
    }

    if (!res.ok) {
      throw Object.assign(
        new Error(
          data?.msg ||
          data?.message ||
          data?.error_description ||
          'Request failed. Please try again.'
        ),
        { status: res.status }
      );
    }

    return data;
  } finally {
    if (timeout !== undefined) clearTimeout(timeout);
  }
}

type Auth = {
  session: Session | null;
  signIn: (
    email: string,
    password: string,
    register: boolean
  ) => Promise<string>;
  signOut: () => void;
};

const Context = createContext<Auth | null>(null);

function revoke(token?: string) {
  if (!token) return Promise.resolve();
  return api(
    '/auth/v1/logout?scope=local',
    'POST',
    undefined,
    token
  );
}

export function AuthProvider({
  children,
  onReady
}: {
  children: React.ReactNode;
  onReady?: () => void;
}) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => { if (ready) onReady?.(); }, [ready, onReady]);
  const busy = useRef(false);
  const started = useRef(false);
  const generation = useRef(0);
  const refreshToken = useRef<string | null>(null);

  async function acceptSession(data: any, version: number) {
    if (typeof data?.access_token !== 'string' || !data.access_token.trim() ||
        typeof data?.refresh_token !== 'string' || !data.refresh_token.trim() ||
        typeof data?.user?.id !== 'string' || !data.user.id.trim()) {
      throw new Error('No valid session returned.');
    }

    const next: FullSession = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Number(data.expires_at) ||
        Math.floor(Date.now() / 1000) +
        (Number(data.expires_in) || 3600),
      user: {
        id: data.user.id,
        email: data.user.email
      }
    };

    if (version !== generation.current) {
      void revoke(next.access_token).catch(() => {});
      return;
    }

    try {
      await saveToken(next.refresh_token);
    } catch {
      if (version === generation.current) {
        refreshToken.current = null;
        active = null;
        setSession(null);
        await saveToken(null).catch(() => {});
      }
      void revoke(next.access_token).catch(() => {});
      throw new Error('Secure storage is unavailable. Please sign in again.');
    }

    if (version !== generation.current) {
      void revoke(next.access_token).catch(() => {});
      return;
    }

    refreshToken.current = next.refresh_token;
    active = next;
    setSession(next);
  }

  async function refresh() {
    if (busy.current || !refreshToken.current) return;

    busy.current = true;
    const version = generation.current;

    try {
      const data = await api(
        '/auth/v1/token?grant_type=refresh_token',
        'POST',
        { refresh_token: refreshToken.current }
      );

      await acceptSession(data, version);
    } catch (error: any) {
      if (version !== generation.current) return;

      if ([400, 401, 403].includes(error?.status)) {
        refreshToken.current = null;
        active = null;
        setSession(null);
        await saveToken(null).catch(() => {});
      }
    } finally {
      busy.current = false;
    }
  }

  useEffect(() => {
    async function restore() {
      try {
        if (!configured || !nativeStorage) return;

        await storageQueue;

        const version = generation.current;
        const saved = await SecureStore.getItemAsync(STORAGE_KEY);
        if (version !== generation.current) return;
        refreshToken.current = saved;

        if (refreshToken.current) await refresh();
      } catch {
        // Allow manual sign-in if secure storage is unavailable.
      } finally {
        setReady(true);
      }
    }

    if (!started.current) {
      started.current = true;
      void restore();
    }

    function checkSession() {
      if (
        refreshToken.current &&
        (!active ||
          active.expires_at <= Math.floor(Date.now() / 1000) + 60)
      ) {
        void refresh();
      }
    }

    const timer = setInterval(() => {
      if (AppState.currentState === 'active' || Platform.OS === 'web') {
        checkSession();
      }
    }, 30000);

    const listener = AppState.addEventListener('change', state => {
      if (state === 'active') checkSession();
    });

    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, []);

  async function signIn(
    email: string,
    password: string,
    register: boolean
  ) {
    if (busy.current) {
      return 'An account request is already running.';
    }

    busy.current = true;
    const version = ++generation.current;

    try {
      if (!active && refreshToken.current) {
        refreshToken.current = null;
        await saveToken(null);
      }

      const data = await api(
        register
          ? '/auth/v1/signup'
          : '/auth/v1/token?grant_type=password',
        'POST',
        { email, password }
      );

      if (data?.access_token && data?.user?.id) {
        await acceptSession(data, version);
        return version === generation.current
          ? 'Signed in.'
          : 'Sign-in cancelled.';
      }

      if (register) {
        return 'Check your email to confirm your account, then sign in.';
      }

      throw new Error('No session returned.');
    } finally {
      busy.current = false;
    }
  }

  function signOut() {
    const token = active?.access_token;

    generation.current++;
    refreshToken.current = null;
    active = null;
    setSession(null);

    void saveToken(null).catch(() => {
      Alert.alert(
        'Secure storage error',
        'The saved session could not be cleared. Please try signing out again.'
      );
    });

    void revoke(token).catch(() => {});
  }

  return (
    <Context.Provider value={{ session, signIn, signOut }}>
      {ready ? children : <ActivityIndicator style={{ flex: 1 }} />}
    </Context.Provider>
  );
}

export function useAuth() {
  const a = useContext(Context);
  if (!a) throw new Error('Missing account provider');
  return a;
}
