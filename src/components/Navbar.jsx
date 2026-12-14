import { Link } from "react-router";
import { useAuth } from "../context/auth.context";
import Logo from "./Logo";
import FallbackImage from "./FallbackImage";
import defaultAvatar from "../assets/default-avatar.svg";

function Navbar({ logOut, setShowLogin }) {
  const { user } = useAuth();

  return (
    <header className="site-nav">
      <div className="site-nav-inner">
        <Link to={user ? "/profile" : "/"} className="brand-link" aria-label="Piano Diary home">
          <Logo size={34} />
        </Link>
        <div className="nav-actions">
          {user ? (
            <>
              <div className="nav-user">
                <FallbackImage src={user.image} fallback={defaultAvatar} className="avatar" />
                <span className="nav-user-name">{user.fullName || "Pianist"}</span>
              </div>
              <button className="btn btn-ghost" onClick={logOut}>Log out</button>
            </>
          ) : (
            <>
              <button className="btn btn-ghost login-btn" onClick={() => setShowLogin(true)}>Log in</button>
              <Link to="/signup" className="btn btn-primary">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
export default Navbar;
