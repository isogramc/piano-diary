import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/auth.context';
import './styles/SignUpPage.css';

const MIN_PASSWORD_LENGTH = 6;

// Opened from the link in a password-reset email. Supabase logs the user in from the link,
// so all that's left is choosing the new password.
function ResetPasswordPage({ onLogin }) {
  const { isLoggedIn, isLoading, updatePassword } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const busy = useRef(false); // blocks a second click before React has re-rendered
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy.current) return;
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    busy.current = true;
    setError('');
    setSaving(true);
    try {
      await updatePassword(password);
      navigate('/profile');
    } catch (err) {
      setError(err.message);
      setSaving(false);
      busy.current = false;
    }
  };

  if (isLoading) return <div className="page"><p className="muted">Loading…</p></div>;

  if (!isLoggedIn) {
    return (
      <div className="page auth-page">
        <div className="card auth-card">
          <h1>This link has expired</h1>
          <p>Password reset links only work once and for a limited time. Request a new one from the login window.</p>
          <button className="btn btn-primary btn-lg auth-wide" onClick={onLogin}>Open login</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page auth-page">
      <div className="card auth-card">
        <h1>Choose a new password</h1>
        <p>You&apos;ll stay logged in after saving it.</p>
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="field">
            <label htmlFor="new-password">New password</label>
            <input id="new-password" className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`} required autoFocus />
          </div>
          <div className="field">
            <label htmlFor="confirm-password">Repeat new password</label>
            <input id="confirm-password" className="input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" required />
          </div>
          {error && <p className="alert error-message">{error}</p>}
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>{saving ? 'Saving…' : 'Save new password'}</button>
        </form>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
