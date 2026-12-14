import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/auth.context";
import { CloseIcon } from "./Icons";
import mark from "../assets/logo-mark.svg";

// Login window, with a "forgot password" view.
function Login({ setShowLogin }) {
  const { login, requestPasswordReset } = useAuth();
  const [mode, setMode] = useState("login"); // "login" | "forgot" | "sent"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const close = () => setShowLogin(false);
  const switchMode = (next) => {
    setMode(next);
    setError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      close();
      navigate("/profile");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await requestPasswordReset(email);
      switchMode("sent");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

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
              {error && <p className="alert error-message">{error}</p>}
              <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                {submitting ? "Logging in…" : "Log in"}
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
              {error && <p className="alert error-message">{error}</p>}
              <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                {submitting ? "Sending…" : "Send reset link"}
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
            <button className="btn btn-secondary btn-lg auth-wide" onClick={() => switchMode("login")}>Back to log in</button>
          </>
        )}
      </div>
    </div>
  );
}
export default Login;
