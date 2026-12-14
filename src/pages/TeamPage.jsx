import './styles/AboutPage.css'

const TEAM = [
  { name: "Trix Mostert", github: "https://github.com/isogramc", linkedin: "https://www.linkedin.com/in/trixmostert/" },
];

function TeamPage() {
  return (
    <div className="page about-page">
      <div className="prose">
        <span className="eyebrow">Team</span>
        <h1>The person behind Piano Diary</h1>
        <p className="lead">I&apos;d love to hear from you - find me on GitHub or LinkedIn.</p>

        <div className="team-links">
          {TEAM.map((member) => (
            <div className="card team-member" key={member.name}>
              <span className="team-initials" aria-hidden="true">{member.name.split(" ").map((w) => w[0]).join("")}</span>
              <h2>{member.name}</h2>
              <div className="row">
                <a className="btn btn-secondary btn-sm" href={member.github} target="_blank" rel="noopener noreferrer">GitHub</a>
                <a className="btn btn-secondary btn-sm" href={member.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
              </div>
            </div>
          ))}
        </div>

        <div className="embed card">
          <iframe
            src="https://prezi.com/i/g5a4cfbig_wu/"
            title="Team presentation"
            frameBorder="0"
            allowFullScreen
            allow="autoplay; fullscreen"
            scrolling="no"
          ></iframe>
        </div>
      </div>
    </div>
  );
}

export default TeamPage
