import { Link } from 'react-router'
import Logo from './Logo'

function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <Logo size={26} />
        <nav aria-label="Footer">
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </nav>
        <p className="small">© {new Date().getFullYear()} Piano Diary</p>
      </div>
    </footer>
  );
}

export default Footer
