import mark from "../assets/logo-mark.svg";

// The Piano Diary mark plus wordmark. size = height of the mark in px.
function Logo({ size = 36, showName = true }) {
  return (
    <span className="brand" style={{ "--brand-size": `${size}px` }}>
      <img src={mark} alt="" className="brand-mark" width={size} height={size} />
      {showName && (
        <span className="brand-name">
          Piano <span className="brand-name-accent">Diary</span>
        </span>
      )}
      {!showName && <span className="visually-hidden">Piano Diary</span>}
    </span>
  );
}

export default Logo;
