import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "../services/supabase";

const AuthContext = createContext(null);

const toUser = (authUser) =>
  authUser && {
    id: authUser.id,
    email: authUser.email,
    fullName: authUser.user_metadata?.full_name || "",
    image: authUser.user_metadata?.avatar_url || "",
  };

// Supabase answers 429 when too many emails or attempts were sent recently.
const isRateLimited = (error) =>
  error?.status === 429 || String(error?.code || "").startsWith("over_") || /rate limit|too many/i.test(error?.message || "");

// Turn Supabase auth errors into sentences people understand.
// context: "login" | "email" (signup, resend, password reset) - rate-limit messages differ.
function friendlyAuthError(error, fallback, context) {
  const code = error?.code || "";
  const message = error?.message || "";
  if (isRateLimited(error)) {
    return context === "login"
      ? "Too many login attempts. Please wait a minute, then try again."
      : "We've already sent you an email - check your inbox (and spam folder). If nothing has arrived, try again in a minute.";
  }
  if (code === "captcha_failed" || /captcha/i.test(message)) return "The security check didn't go through. Please complete it and try again.";
  if (code === "invalid_credentials" || /invalid login credentials/i.test(message)) return "Incorrect email or password.";
  if (code === "email_not_confirmed" || /email not confirmed/i.test(message)) {
    return "Please confirm your email first - check your inbox for the link we sent.";
  }
  if (code === "user_already_exists" || /already registered/i.test(message)) return "An account with this email already exists. Try logging in.";
  if (code === "weak_password" || /password/i.test(message)) return message || "Please choose a stronger password.";
  if (/failed to fetch|networkerror|load failed/i.test(message)) return "Can't reach the server. Check your internet connection and try again.";
  return fallback;
}

// Throws an Error the screens can show as-is; error.rateLimited tells them to start a cooldown.
const fail = (error, fallback, context) => {
  const friendly = new Error(friendlyAuthError(error, fallback, context));
  friendly.rateLimited = isRateLimited(error);
  throw friendly;
};

// Only send a CAPTCHA token when there is one (CAPTCHA can be switched off).
const withCaptcha = (options, captchaToken) => (captchaToken ? { ...options, captchaToken } : options);

const siteUrl = (path) => `${window.location.origin}${path}`;

function AuthProviderWrapper({ children }) {
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Older versions of the app stored login data under these keys.
    ["tokens", "user", "pianoTutorAuth"].forEach((key) => localStorage.removeItem(key));

    // Supabase restores the session itself (and finishes email-confirmation / reset links).
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setIsLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => data.subscription.unsubscribe();
  }, []);

  const login = useCallback(async (email, password, captchaToken) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
      options: withCaptcha({}, captchaToken),
    });
    if (error) fail(error, "Login failed. Please try again.", "login");
    return toUser(data.user);
  }, []);

  // Returns { needsConfirmation } - true when the user must click the link in their email first.
  const signup = useCallback(async ({ email, password, fullName, image, captchaToken }) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: withCaptcha(
        { data: { full_name: fullName.trim(), avatar_url: image || "" }, emailRedirectTo: siteUrl("/profile") },
        captchaToken
      ),
    });
    if (error) fail(error, "Couldn't create your account. Please try again.", "email");
    return { needsConfirmation: !data.session };
  }, []);

  const resendConfirmation = useCallback(async (email, captchaToken) => {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email.trim(),
      options: withCaptcha({ emailRedirectTo: siteUrl("/profile") }, captchaToken),
    });
    if (error) fail(error, "Couldn't resend the email. Please try again.", "email");
  }, []);

  const requestPasswordReset = useCallback(async (email, captchaToken) => {
    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      withCaptcha({ redirectTo: siteUrl("/reset-password") }, captchaToken)
    );
    if (error) fail(error, "Couldn't send the reset email. Please try again.", "email");
  }, []);

  const updatePassword = useCallback(async (password) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) fail(error, "Couldn't change your password. Please try again.");
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const value = useMemo(
    () => ({
      user: toUser(session?.user),
      isLoggedIn: Boolean(session?.user),
      isLoading,
      login,
      signup,
      resendConfirmation,
      requestPasswordReset,
      updatePassword,
      logout,
    }),
    [session, isLoading, login, signup, resendConfirmation, requestPasswordReset, updatePassword, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export { AuthProviderWrapper, AuthContext };
