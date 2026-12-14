import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/auth.context";
import { useCooldown, formatCountdown, EMAIL_COOLDOWN_SECONDS } from "../hooks/useCooldown";
import Captcha, { captchaEnabled } from "./Captcha";
import { CloseIcon } from "./Icons";
import mark from "../assets/logo-mark.svg";

const LOGIN_COOLDOWN_SECONDS = 60;

// Login window, with a "forgot password" view.
function Login({ setShowLogin }) {
  const { login, requestPasswordReset } = useAuth();
  const [mode, setMode] = useState("login"); // "login" | "forgot" | "sent"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const busy = useRef(false); // blocks a second click before React has re-rendered
  const captcha = useRef(null);
  const navigate = useNavigate();

  const [loginWait, startLoginWait] = useCooldown("login");
  const [resetWait, startResetWait] = useCooldown(`reset:${email.trim().toLowerCase()}`);

  const close = () => setShowLogin(false);
  const switchMode = (next) => {
    setMode(next);
    setError("");
    setCaptchaToken("");
  };
  const needsCaptcha = captchaEnabled && !captchaToken;

  // Runs one request at a time; always resets the single-use CAPTCHA afterwards.
  const attempt = async (request, onRateLimit) => {
    if (busy.current) return;
    busy.current = true;
    setSubmitting(true);
    setError("");
    try {
      await request();
    } catch (err) {
      setError(err.message);
      if (err.rateLimited) onRateLimit();
    } finally {
      busy.current = false;
      setSubmitting(false);
      captcha.current?.reset();
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    attempt(async () => {
      await login(email, password, captchaToken);
      close();
      navigate("/profile");
    }, () => startLoginWait(LOGIN_COOLDOWN_SECONDS));
  };

  const handleReset = (e) => {
    e.preventDefault();
    attempt(async () => {
      await requestPasswordReset(email, captchaToken);
      startResetWait(EMAIL_COOLDOWN_SECONDS);
      switchMode("sent");
    }, () => startResetWait(EMAIL_COOLDOWN_SECONDS));
  };

  const loginLabel = submitting ? "Logging in…" : loginWait ? `Try again in ${formatCountdown(loginWait)}` : "Log in";
  const resetLabel = submitting ? "Sending…" : resetWait ? `Send again in ${formatCountdown(resetWait)}` : "Send reset link";

  return (
    <div className="modal-overlay" onClick={close}>
      <div className="modal login-popup" role="dialog" aria-modal="true" aria-labelledby="login-title" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal-close close-button" onClick={close} aria-label="Close"><CloseIcon /></button>
        <img src={mark} alt="" className="brand-mark" width={44} height={44} />

        {mode === "login" && (
          <>
            <h2 id="login-title">Welcome back</h2>
            <p>Log in to pick up where you left off.</p>
            <form onSubmit={handleLogin} className="auth-form login-form">
              <div className="field">
                <label htmlFor="login-email">Email</label>
                <input id="login-email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required autoFocus />
              </div>
              <div className="field">
                <div className="field-label-row">
                  <label htmlFor="login-password">Password</label>
                  <button type="button" className="link-button small" onClick={() => switchMode("forgot")}>Forgot password?</button>
                </div>
                <input id="login-password" className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
              </div>
              <Captcha ref={captcha} action="login" onToken={setCaptchaToken} />
              {error && <p className="alert error-message" role="alert">{error}</p>}
              <button type="submit" className="btn btn-primary btn-lg" disabled={submitting || loginWait > 0 || needsCaptcha}>
                {loginLabel}
              </button>
            </form>
            <p className="modal-footer">
              New to Piano Diary? <Link to="/signup" onClick={close}>Create an account</Link>
            </p>
          </>
        )}

        {mode === "forgot" && (
          <>
            <h2 id="login-title">Reset your password</h2>
            <p>Enter your email and we&apos;ll send you a link to choose a new password.</p>
            <form onSubmit={handleReset} className="auth-form">
              <div className="field">
                <label htmlFor="reset-email">Email</label>
                <input id="reset-email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required autoFocus />
              </div>
              <Captcha ref={captcha} action="reset" onToken={setCaptchaToken} />
              {error && <p className="alert error-message" role="alert">{error}</p>}
              <button type="submit" className="btn btn-primary btn-lg" disabled={submitting || resetWait > 0 || needsCaptcha}>
                {resetLabel}
              </button>
            </form>
            <p className="modal-footer">
              <button type="button" className="link-button" onClick={() => switchMode("login")}>Back to log in</button>
            </p>
          </>
        )}

        {mode === "sent" && (
          <>
            <h2 id="login-title">Check your email</h2>
            <p>
              If there&apos;s an account for <strong>{email}</strong>, we&apos;ve sent a link to reset your password.
              It can take a minute to arrive - check your spam folder too.
            </p>
            <div className="auth-form">
              <button className="btn btn-secondary btn-lg" onClick={() => switchMode("forgot")} disabled={resetWait > 0}>
                {resetWait ? `Send again in ${formatCountdown(resetWait)}` : "Send it again"}
              </button>
              <button className="btn btn-ghost" onClick={() => switchMode("login")}>Back to log in</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
export default Login;
