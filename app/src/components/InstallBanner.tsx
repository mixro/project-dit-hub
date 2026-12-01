import { useEffect, useState } from "react";
import { dismissInstall, promptInstall, useInstall } from "../lib/install";
import { track } from "../lib/analytics";

/** Thin banner above the top bar on phones and tablets: "Keep INSTiWISE on your screen". Hidden on desktop,
 *  inside the installed app, once installed, and for 30 days after "Not now". */
export function InstallBanner() {
  const s = useInstall();
  const [help, setHelp] = useState(false);
  const visible = s.mobile && !s.installed && !s.dismissed;

  useEffect(() => { if (visible) track("install_banner_shown", { platform: s.platform, canPrompt: s.canPrompt }); }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!visible) return null;

  const install = async () => {
    track("install_clicked", { platform: s.platform, canPrompt: s.canPrompt });
    const outcome = await promptInstall();
    if (outcome === "unavailable") setHelp(true); // no system dialog: show the steps instead
    else track("install_result", { outcome });
  };
  const close = () => { dismissInstall(); track("install_dismissed", { platform: s.platform, afterHelp: help }); };

  return (
    <div className="install-banner" role="region" aria-label="Install the app">
      <div className="install-inner">
        <img className="install-icon" src="/icons/icon-192.png" alt="" width="36" height="36" />
        {help ? (
          <p className="install-text install-help">
            {s.platform === "ios" ? (
              <>Tap <strong>Share</strong> <ShareIcon /> then <strong>Add to Home Screen</strong>.</>
            ) : (
              <>Open your browser menu <strong>⋮</strong> and tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</>
            )}
          </p>
        ) : (
          <p className="install-text">
            <strong>Keep INSTiWISE on your screen</strong>
            <span className="install-sub">Open it like an app, one tap away.</span>
          </p>
        )}
        {help ? (
          <button className="install-btn" onClick={close}>Done</button>
        ) : (
          <button className="install-btn" onClick={install}>Install app</button>
        )}
        <button className="install-close" aria-label="Not now" title="Not now" onClick={close}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6Z" fill="currentColor" /></svg>
        </button>
      </div>
    </div>
  );
}

function ShareIcon() {
  return (
    <svg className="install-share" viewBox="0 0 24 24" width="15" height="15" aria-label="(the square with an up arrow)">
      <path d="M12 3 8 7l1.4 1.4L11 6.8V15h2V6.8l1.6 1.6L16 7Zm-6 7v10h12V10h-3v2h1v6H8v-6h1v-2Z" fill="currentColor" />
    </svg>
  );
}
