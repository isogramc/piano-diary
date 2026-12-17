import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/auth.context';
import { useCooldown, formatCountdown, EMAIL_COOLDOWN_SECONDS } from '../hooks/useCooldown';
import Captcha, { captchaEnabled } from '../components/Captcha';
import FallbackImage from '../components/FallbackImage';
import defaultAvatar from '../assets/default-avatar.svg';
import './styles/SignUpPage.css';

const MIN_PASSWORD_LENGTH = 6;

function SignUpPage({ onLogin }) {
  const { signup, resendConfirmation } = useAuth();
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const busy = useRef(false); // blocks a second click before React has re-rendered
  const captcha = useRef(null);
  const navigate = useNavigate();

  const [emailWait, startEmailWait] = useCooldown(`signup:${email.trim().toLowerCase()}`);
  const needsCaptcha = captchaEnabled && !captchaToken;
  // Robot avatar from robohash.org, picked from the email as it is typed.
  // A short pause after typing avoids a new image request on every keystroke.
  const [avatarUrl, setAvatarUrl] = useState('');
  useEffect(() => {
    const value = email.trim().toLowerCase();
    const timer = setTimeout(
      () => setAvatarUrl(value ? `https://robohash.org/${encodeURIComponent(value)}.png?size=200x200` : ''),
      250
    );
    return () => clearTimeout(timer);
  }, [email]);

  // One request at a time; the single-use CAPTCHA is reset afterwards.
  const attempt = async (request) => {
    if (busy.current) return;
    busy.current = true;
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      await request();
    } catch (err) {
      setError(err.message);
      if (err.rateLimited) startEmailWait(EMAIL_COOLDOWN_SECONDS);
    } finally {
      busy.current = false;
      setSubmitting(false);
      captcha.current?.reset();
    }
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    attempt(async () => {
      const { needsConfirmation } = await signup({ email, fullName, password, image: avatarUrl, captchaToken });
      if (needsConfirmation) {
        startEmailWait(EMAIL_COOLDOWN_SECONDS); // an email has just gone out
        setAwaitingConfirmation(true);
      } else {
        navigate('/profile');
      }
    });
  };

  const handleResend = () =>
    attempt(async () => {
      await resendConfirmation(email, captchaToken);
      startEmailWait(EMAIL_COOLDOWN_SECONDS);
      setNotice('Sent again - check your inbox (and spam folder).');
    });

  if (awaitingConfirmation) {
    return (
      <div className="page auth-page signup-page">
        <div className="card auth-card confirm-card">
          <span className="confirm-icon" aria-hidden="true">✉️</span>
          <h1>Check your inbox</h1>
          <p>
            We sent a confirmation link to <strong>{email}</strong>. Click it to finish setting up your Piano Diary -
            your example songs will be waiting.
          </p>
          <p className="small muted">Nothing there after a minute? Check your spam folder, or send it again.</p>
          {emailWait === 0 && <Captcha ref={captcha} action="resend" onToken={setCaptchaToken} />}
          <div className="row">
            <button className="btn btn-secondary" onClick={handleResend} disabled={submitting || emailWait > 0 || needsCaptcha}>
              {submitting ? 'Sending…' : emailWait ? `Resend in ${formatCountdown(emailWait)}` : 'Resend email'}
            </button>
            <button className="btn btn-ghost" onClick={onLogin}>Log in</button>
          </div>
          {notice && <p className="alert alert-success" role="status">{notice}</p>}
          {error && <p className="alert error-message" role="alert">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="page auth-page signup-page">
      <div className="card auth-card">
        <div className="signup-intro">
          <h1>Start your Piano Diary</h1>
          <p>Your account comes with three example songs to explore.</p>
        </div>
        <div className="avatar-preview">
          <FallbackImage src={avatarUrl} fallback={defaultAvatar} alt={avatarUrl ? 'Your robot avatar' : ''} />
          <p className="small muted" aria-live="polite">
            {avatarUrl ? 'Your robot avatar - it changes as you type your email.' : 'Type your email to get your robot avatar.'}
          </p>
        </div>
        <form onSubmit={handleSignUp} className="auth-form signup-form">
          <div className="field">
            <label htmlFor="su-email">Email</label>
            <input id="su-email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          </div>
          <div className="field">
            <label htmlFor="su-name">Name</label>
            <input id="su-name" className="input" type="text" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" required />
          </div>
          <div className="field">
            <label htmlFor="su-password">Password</label>
            <input id="su-password" className="input" type="password" placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`} value={password} onChange={(e) => setPassword(e.target.value)} minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" required />
          </div>
          <Captcha ref={captcha} action="signup" onToken={setCaptchaToken} />
          {error && <p className="alert error-message" role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting || emailWait > 0 || needsCaptcha}>
            {submitting ? 'Creating account…' : emailWait ? `Try again in ${formatCountdown(emailWait)}` : 'Create account'}
          </button>
        </form>
        <p className="modal-footer">Already have an account? <button type="button" className="link-button" onClick={onLogin}>Log in</button></p>
      </div>
    </div>
  );
}

export default SignUpPage;
