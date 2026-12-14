import { useState } from "react";

// Shows `fallback` when `src` is empty or fails to load.
function FallbackImage({ src, fallback, alt = "", ...props }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const usable = src && src !== failedSrc ? src : fallback;
  return <img src={usable} alt={alt} onError={() => usable !== fallback && setFailedSrc(src)} {...props} />;
}

export default FallbackImage;
