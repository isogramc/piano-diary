import { Link } from "react-router";
import './styles/AboutPage.css';

function AboutPage() {
  return (
    <div className="page about-page">
      <article className="prose">
        <span className="eyebrow">About</span>
        <h1>About Piano Diary</h1>
        <p className="lead">
          Piano Diary gives you a place to learn piano through interactive features, sharing and musical
          &quot;play-alongs&quot;. Built on a web audio framework, it offers a responsive and engaging way to practise
          right in your browser.
        </p>

        <div className="embed card">
          <iframe
            src="https://prezi.com/p/embed/mY6IVXCcNhuXQYL3ZXEM/"
            title="Piano Diary presentation"
            frameBorder="0"
            allowFullScreen
            allow="autoplay; fullscreen"
          ></iframe>
        </div>

        <h2>The developer</h2>
        <p>
          Trix is a developer at the beginning of her journey in the tech world.
        </p>
        <p>
          With creativity as her driving force, she is passionate about coding and constantly seeking
          opportunities to learn and grow, with a vision of building a bright and successful future as an
          innovative and impactful developer.
        </p>
        <Link to="/contact" className="btn btn-secondary">Get in touch</Link>
      </article>
    </div>
  );
}

export default AboutPage;
