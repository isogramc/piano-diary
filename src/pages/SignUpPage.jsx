import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/auth.context';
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
  const [submitting, setSubmitting] = useState(false);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
  const [resendState, setResendState] = useState(""); // "" | "sending" | "sent" | error text
  const navigate = useNavigate();

  const avatarUrl = email ? `https://robohash.org/${encodeURIComponent(email)}.png?size=200x200` : '';

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { needsConfirmation } = await signup({ email, fullName, password, image: avatarUrl });
      if (needsConfirmation) {
        setAwaitingConfirmation(true);
        setSubmitting(false);
      } else {
        navigate('/profile');
      }
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setResendState('sending');
    try {
      await resendConfirmation(email);
      setResendState('sent');
    } catch (err) {
      setResendState(err.message);
    }
  };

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
          <div className="row">
            <button className="btn btn-secondary" onClick={handleResend} disabled={resendState === 'sending' || resendState === 'sent'}>
              {resendState === 'sending' ? 'Sending…' : resendState === 'sent' ? 'Sent again' : 'Resend email'}
            </button>
            <button className="btn btn-ghost" onClick={onLogin}>Log in</button>
          </div>
          {resendState && !['sending', 'sent'].includes(resendState) && <p className="alert error-message">{resendState}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="page auth-page signup-page">
      <div className="card auth-card">
        <div className="auth-card-header">
          <FallbackImage src={avatarUrl} fallback={defaultAvatar} className="avatar avatar-lg" />
          <div>
            <h1>Start your Piano Diary</h1>
            <p>Your account comes with three example songs to explore.</p>
          </div>
        </div>
        <form onSubmit={handleSignUp} className="auth-form signup-form">
          <div className="field">
            <label htmlFor="su-name">Name</label>
            <input id="su-name" className="input" type="text" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" required />
          </div>
          <div className="field">
            <label htmlFor="su-email">Email</label>
            <input id="su-email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          </div>
          <div className="field">
            <label htmlFor="su-password">Password</label>
            <input id="su-password" className="input" type="password" placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`} value={password} onChange={(e) => setPassword(e.target.value)} minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" required />
          </div>
          {error && <p className="alert error-message">{error}</p>}
          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p className="modal-footer">Already have an account? <button type="button" className="link-button" onClick={onLogin}>Log in</button></p>
      </div>
    </div>
  );
}

export default SignUpPage;
