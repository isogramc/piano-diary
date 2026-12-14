import { Link } from "react-router";
import ProjectsList from "../components/ProjectsList";
import Piano from "../components/Piano";
import { MusicIcon, RecordIcon, TrophyIcon } from "../components/Icons";
import "./styles/LandingPage.css";

const FEATURES = [
  { icon: RecordIcon, title: "Play and record", text: "Play the on-screen piano with your mouse or computer keyboard, and save every take - rhythm included." },
  { icon: TrophyIcon, title: "A new challenge every day", text: "Each day brings a fresh major scale to master. Record it, and Piano Diary checks it for you." },
  { icon: MusicIcon, title: "Play along", text: "Replay any track and follow the keys as they light up, on screen or on your own piano." },
];

function LandingPage({ onLogin }) {
  return (
    <div className="landing">
      <section className="hero page">
        <div className="hero-text">
          <span className="eyebrow">Your piano practice journal</span>
          <h1>Practise a little every day. <span className="hero-accent">Hear how far you&apos;ve come.</span></h1>
          <p className="hero-lead">
            Piano Diary keeps every melody you play in one place, gives you a daily scale challenge, and lets you play along with your own recordings.
          </p>
          <div className="row hero-actions">
            <Link to="/signup" className="btn btn-primary btn-lg">Create your diary</Link>
            <button className="btn btn-secondary btn-lg" onClick={onLogin}>Log in</button>
          </div>
          <p className="small muted">Free to use. New accounts start with three example songs.</p>
        </div>
        <div className="hero-visual card">
          <div className="hero-visual-header">
            <span className="badge badge-ribbon">Try it</span>
            <span className="small muted">Click a key, or press Z X C V on your keyboard</span>
          </div>
          <Piano showHints={false} />
        </div>
      </section>

      <section className="page features">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <div className="feature" key={title}>
            <span className="feature-icon"><Icon /></span>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </section>

      <section className="page community">
        <div className="page-header">
          <div>
            <span className="eyebrow">From the community</span>
            <h2>What people are practising</h2>
          </div>
        </div>
        <ProjectsList />
      </section>
    </div>
  );
}

export default LandingPage;
