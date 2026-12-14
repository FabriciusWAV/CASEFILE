"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { accountUrl, cloudConfigured, getCloud } from "./client";

export interface Account {
  id: string;
  email: string;
  name: string;
}

interface AuthValue {
  configured: boolean;
  ready: boolean;
  account: Account | null;
  /** The player opened a password-reset link and should choose a new password. */
  recovering: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  /** Returns true when the account still has to be confirmed by e-mail. */
  signUp: (email: string, password: string, name: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  /** Deletes the account and everything saved on it (progress, results), then signs out locally. */
  deleteAccount: () => Promise<void>;
  sendReset: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

/** Supabase's English error messages, in Danish. */
export function authErrorText(e: unknown): string {
  const m = e instanceof Error ? e.message : String(e);
  if (/invalid login credentials/i.test(m)) return "Forkert e-mail eller adgangskode.";
  if (/email not confirmed/i.test(m)) return "Kontoen er ikke bekræftet endnu. Tjek din e-mail for bekræftelseslinket.";
  if (/already registered|already been registered/i.test(m)) return "Der findes allerede en konto med den e-mail. Log ind i stedet.";
  if (/password should be at least|weak password/i.test(m)) return "Adgangskoden er for kort eller for svag. Brug mindst 8 tegn.";
  if (/rate limit|too many/i.test(m)) return "For mange forsøg. Vent lidt, og prøv igen.";
  if (/error sending/i.test(m)) return "E-mailen kunne ikke sendes. Prøv igen senere.";
  if (/invalid email|unable to validate email/i.test(m)) return "E-mailadressen er ikke gyldig.";
  if (/signups not allowed/i.test(m)) return "Det er ikke muligt at oprette nye konti lige nu.";
  if (/failed to fetch|network/i.test(m)) return "Ingen forbindelse. Tjek dit netværk.";
  return m;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(!cloudConfigured);
  const [account, setAccount] = useState<Account | null>(null);
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    if (!cloudConfigured) return;
    let unsub: (() => void) | undefined;
    let alive = true;
    void getCloud().then(async (sb) => {
      const toAccount = (u: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null | undefined): Account | null =>
        u ? { id: u.id, email: u.email ?? "", name: String(u.user_metadata?.display_name ?? "") } : null;
      const { data } = await sb.auth.getSession();
      if (!alive) return;
      setAccount(toAccount(data.session?.user));
      setReady(true);
      const { data: sub } = sb.auth.onAuthStateChange((event, session) => {
        if (event === "PASSWORD_RECOVERY") setRecovering(true);
        setAccount(toAccount(session?.user));
      });
      unsub = () => sub.subscription.unsubscribe();
    });
    return () => {
      alive = false;
      unsub?.();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const sb = await getCloud();
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
  }, []);

  const signUp = useCallback(async (email: string, password: string, name: string) => {
    const sb = await getCloud();
    const { data, error } = await sb.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { display_name: name.trim().slice(0, 40), age_15_confirmed: true }, emailRedirectTo: accountUrl() },
    });
    if (error) throw error;
    // Supabase answers an existing, confirmed address with a user without identities.
    if (data.user && data.user.identities?.length === 0) throw new Error("already registered");
    return !data.session;
  }, []);

  const signOut = useCallback(async () => {
    const sb = await getCloud();
    await sb.auth.signOut();
    setRecovering(false);
  }, []);

  const deleteAccount = useCallback(async () => {
    const sb = await getCloud();
    const { error } = await sb.rpc("delete_my_account");
    if (error) throw error;
    // The user no longer exists, so only the local session can be cleared.
    await sb.auth.signOut({ scope: "local" });
    setRecovering(false);
  }, []);

  const sendReset = useCallback(async (email: string) => {
    const sb = await getCloud();
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: accountUrl() });
    if (error) throw error;
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const sb = await getCloud();
    const { error } = await sb.auth.updateUser({ password });
    if (error) throw error;
    setRecovering(false);
  }, []);

  const value = useMemo<AuthValue>(
    () => ({ configured: cloudConfigured, ready, account, recovering, signIn, signUp, signOut, deleteAccount, sendReset, updatePassword }),
    [ready, account, recovering, signIn, signUp, signOut, deleteAccount, sendReset, updatePassword],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
