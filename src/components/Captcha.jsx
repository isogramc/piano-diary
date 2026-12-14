import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

// Cloudflare Turnstile. Set VITE_TURNSTILE_SITE_KEY to switch it on; without it no CAPTCHA is shown.
// The matching secret key goes into Supabase (Authentication > Attack Protection), never into the app.
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;
// eslint-disable-next-line react-refresh/only-export-components
export const captchaEnabled = Boolean(SITE_KEY);

let scriptPromise = null;
function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = () => resolve(window.turnstile);
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error("Turnstile failed to load"));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

// Usage: <Captcha ref={captchaRef} action="login" onToken={setToken} />
// Tokens work once, so call captchaRef.current.reset() after every attempt.
const Captcha = forwardRef(function Captcha({ action, onToken }, ref) {
  const container = useRef(null);
  const widgetId = useRef(null);
  const onTokenRef = useRef(onToken);
  onTokenRef.current = onToken;
  const [loadError, setLoadError] = useState(false);

  useImperativeHandle(ref, () => ({
    reset() {
      onTokenRef.current("");
      if (widgetId.current !== null) window.turnstile?.reset(widgetId.current);
    },
  }));

  useEffect(() => {
    if (!captchaEnabled) return undefined;
    let cancelled = false;
    loadTurnstile()
      .then((turnstile) => {
        if (cancelled || !container.current) return;
        widgetId.current = turnstile.render(container.current, {
          sitekey: SITE_KEY,
          action,
          theme: "light",
          size: "flexible",
          callback: (token) => onTokenRef.current(token),
          "expired-callback": () => onTokenRef.current(""),
          "error-callback": () => onTokenRef.current(""),
        });
      })
      .catch(() => !cancelled && setLoadError(true));
    return () => {
      cancelled = true;
      if (widgetId.current !== null) {
        window.turnstile?.remove(widgetId.current);
        widgetId.current = null;
      }
    };
  }, [action]);

  if (!captchaEnabled) return null;
  return (
    <div className="captcha">
      <div ref={container} />
      {loadError && (
        <p className="alert error-message">Couldn&apos;t load the security check. Check your connection and refresh the page.</p>
      )}
    </div>
  );
});

export default Captcha;
