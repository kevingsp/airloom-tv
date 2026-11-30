interface ChannelArtworkProps {
  channelId: string;
}

/**
 * Restrained editorial 16:9 preview backdrops tailored to each channel's tone.
 * Pure inline SVG so previews render crisply offline and under strict CSP.
 */
export function ChannelArtwork({ channelId }: ChannelArtworkProps) {
  if (channelId === 'demo-meridian') {
    return (
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className="preview-art-svg" aria-hidden="true">
        <rect width="640" height="360" fill="#121210" />
        <defs>
          <radialGradient id="art-meridian-glow" cx="72%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#c99951" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#3a2f20" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#121210" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill="url(#art-meridian-glow)" />
        {/* Meridian latitude/longitude broadcast arcs */}
        <g stroke="#f4efe6" strokeOpacity="0.1" fill="none" strokeWidth="1">
          <circle cx="430" cy="140" r="190" />
          <circle cx="430" cy="140" r="130" />
          <ellipse cx="430" cy="140" rx="75" ry="190" />
          <line x1="0" y1="140" x2="640" y2="140" />
          <line x1="430" y1="0" x2="430" y2="360" />
        </g>
        <path d="M0 245 Q 210 190 420 225 T 640 198" stroke="#d9aa61" strokeOpacity="0.45" strokeWidth="1.5" fill="none" />
      </svg>
    );
  }

  if (channelId === 'demo-kino') {
    return (
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className="preview-art-svg" aria-hidden="true">
        <rect width="640" height="360" fill="#101010" />
        <defs>
          <linearGradient id="art-kino-beam" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#f4efe6" stopOpacity="0.16" />
            <stop offset="50%" stopColor="#f4efe6" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#0b0b0a" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Noir Venetian light shafts */}
        <polygon points="180,0 320,0 520,360 340,360" fill="url(#art-kino-beam)" />
        <polygon points="360,0 440,0 620,360 540,360" fill="url(#art-kino-beam)" opacity="0.65" />
        <rect x="36" y="36" width="568" height="288" fill="none" stroke="#f4efe6" strokeOpacity="0.09" strokeWidth="1" />
        <line x1="36" y1="180" x2="604" y2="180" stroke="#f4efe6" strokeOpacity="0.05" />
      </svg>
    );
  }

  if (channelId === 'demo-fieldwork') {
    return (
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className="preview-art-svg" aria-hidden="true">
        <rect width="640" height="360" fill="#101516" />
        <defs>
          <linearGradient id="art-field-sky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1b2628" />
            <stop offset="55%" stopColor="#161c1d" />
            <stop offset="100%" stopColor="#0f1212" />
          </linearGradient>
          <radialGradient id="art-field-sun" cx="68%" cy="46%" r="34%">
            <stop offset="0%" stopColor="#d9aa61" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#161c1d" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill="url(#art-field-sky)" />
        <rect width="640" height="360" fill="url(#art-field-sun)" />
        {/* Layered coastal ridge silhouettes */}
        <path d="M0 220 Q 130 185 270 212 T 530 198 L 640 210 L 640 360 L 0 360 Z" fill="#141a1b" />
        <path d="M0 258 Q 190 232 380 254 T 640 240 L 640 360 L 0 360 Z" fill="#0e1213" />
        <line x1="0" y1="220" x2="640" y2="220" stroke="#d9aa61" strokeOpacity="0.2" />
      </svg>
    );
  }

  if (channelId === 'demo-atelier') {
    return (
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className="preview-art-svg" aria-hidden="true">
        <rect width="640" height="360" fill="#151311" />
        <defs>
          <linearGradient id="art-atelier-warm" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2a241c" />
            <stop offset="100%" stopColor="#131210" />
          </linearGradient>
        </defs>
        <rect width="640" height="360" fill="url(#art-atelier-warm)" />
        {/* Architectural timber & concrete joinery geometry */}
        <g stroke="#f4efe6" strokeOpacity="0.11" fill="none" strokeWidth="1">
          <rect x="88" y="44" width="220" height="272" />
          <rect x="308" y="44" width="244" height="148" />
          <circle cx="430" cy="118" r="52" stroke="#d9aa61" strokeOpacity="0.32" />
          <line x1="308" y1="192" x2="552" y2="316" />
        </g>
      </svg>
    );
  }

  if (channelId === 'demo-velocity') {
    return (
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className="preview-art-svg" aria-hidden="true">
        <rect width="640" height="360" fill="#111212" />
        <defs>
          <linearGradient id="art-vel-sweep" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#111212" />
            <stop offset="65%" stopColor="#23201b" />
            <stop offset="100%" stopColor="#c99951" stopOpacity="0.22" />
          </linearGradient>
        </defs>
        <rect width="640" height="360" fill="url(#art-vel-sweep)" />
        {/* Sweeping endurance telemetry curves */}
        <g fill="none" strokeLinecap="round">
          <path d="M-20 280 C 160 270, 260 120, 660 88" stroke="#d9aa61" strokeOpacity="0.42" strokeWidth="2" />
          <path d="M-20 305 C 180 295, 290 155, 660 122" stroke="#f4efe6" strokeOpacity="0.14" strokeWidth="1.25" />
          <path d="M-20 330 C 200 320, 320 190, 660 156" stroke="#f4efe6" strokeOpacity="0.08" strokeWidth="1" />
        </g>
      </svg>
    );
  }

  if (channelId === 'demo-nightwave') {
    return (
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className="preview-art-svg" aria-hidden="true">
        <rect width="640" height="360" fill="#0f0f10" />
        <defs>
          <radialGradient id="art-night-orb" cx="50%" cy="48%" r="48%">
            <stop offset="0%" stopColor="#c99951" stopOpacity="0.2" />
            <stop offset="60%" stopColor="#1c1a18" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0f0f10" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill="url(#art-night-orb)" />
        {/* Analog reel & acoustic wave */}
        <circle cx="320" cy="172" r="96" fill="none" stroke="#f4efe6" strokeOpacity="0.12" strokeWidth="1" />
        <circle cx="320" cy="172" r="64" fill="none" stroke="#f4efe6" strokeOpacity="0.08" strokeWidth="1" />
        <path d="M0 172 Q 80 144 160 172 T 320 172 T 480 172 T 640 172" fill="none" stroke="#d9aa61" strokeOpacity="0.38" strokeWidth="1.6" />
      </svg>
    );
  }

  // Imported / custom M3U channel backdrop
  return (
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className="preview-art-svg" aria-hidden="true">
      <rect width="640" height="360" fill="#131311" />
      <g fill="none" strokeLinecap="round">
        <path d="M0 215 C 160 215, 220 125, 320 125 C 420 125, 480 215, 640 215" stroke="#f4efe6" strokeOpacity="0.11" strokeWidth="1.5" />
        <path d="M0 145 C 160 145, 220 235, 320 235 C 420 235, 480 145, 640 145" stroke="#f4efe6" strokeOpacity="0.07" strokeWidth="1.5" />
        <path d="M0 180 C 160 180, 220 160, 320 180 C 420 200, 480 180, 640 180" stroke="#d9aa61" strokeOpacity="0.32" strokeWidth="1.8" />
      </g>
    </svg>
  );
}
