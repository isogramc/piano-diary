import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router';
import LandingPage from './pages/LandingPage';
import ProfilePage from './pages/ProfilePage';
import SignUpPage from './pages/SignUpPage';
import ProfilePageKeys from './pages/ProfilePageKeys';
import ResetPasswordPage from './pages/ResetPasswordPage';
import Login from './components/Login';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/TeamPage';
import './App.css';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import { useAuth } from './context/auth.context';
import { isSupabaseConfigured } from './services/supabase';

const Loading = () => <div className="page"><p className="muted">Loading…</p></div>;

// Sends logged-out visitors to the home page and opens the login popup.
function RequireAuth({ children, onMissing }) {
  const { isLoggedIn, isLoading } = useAuth();
  useEffect(() => {
    if (!isLoading && !isLoggedIn) onMissing(true);
  }, [isLoading, isLoggedIn, onMissing]);
  if (isLoading) return <Loading />;
  return isLoggedIn ? children : <Navigate to="/" replace />;
}

function App() {
  const { isLoggedIn, isLoading, logout } = useAuth();
  const [showLogin, setShowLogin] = useState(false);
  const navigate = useNavigate();
  const openLogin = () => setShowLogin(true);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <>
      {!isSupabaseConfigured && (
        <div className="setup-notice" role="alert">
          Piano Diary isn&apos;t connected to Supabase yet: add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_KEY</code> to <code>.env.local</code>, then restart <code>npm run dev</code>.
        </div>
      )}
      <Navbar logOut={handleLogout} setShowLogin={setShowLogin} />
      {showLogin && <Login setShowLogin={setShowLogin} />}
      <main className="app-main">
        <Routes>
          <Route
            path="/"
            element={isLoading ? <Loading /> : isLoggedIn ? <Navigate to="/profile" replace /> : <LandingPage onLogin={openLogin} />}
          />
          <Route path="/profile" element={<RequireAuth onMissing={setShowLogin}><ProfilePage /></RequireAuth>} />
          <Route path="/edit/:songId" element={<RequireAuth onMissing={setShowLogin}><ProfilePageKeys /></RequireAuth>} />
          <Route path="/signup" element={<SignUpPage onLogin={openLogin} />} />
          <Route path="/reset-password" element={<ResetPasswordPage onLogin={openLogin} />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default App;
