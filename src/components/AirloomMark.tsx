interface AirloomMarkProps {
  size?: number;
  showWordmark?: boolean;
}

/**
 * Airloom identity: three interwoven broadcast lines in warm ivory and muted amber.
 */
export function AirloomMark({ size = 30, showWordmark = true }: AirloomMarkProps) {
  return (
    <div className="airloom-brand">
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="airloom-mark-svg"
      >
        <rect width="36" height="36" rx="9" fill="#1D1D1B" />
        <rect
          x="0.75"
          y="0.75"
          width="34.5"
          height="34.5"
          rx="8.25"
          stroke="#F3EDE2"
          strokeOpacity="0.14"
          strokeWidth="1.5"
        />
        {/* Strand 1: lower ivory wave */}
        <path
          d="M6 23.5C10.5 23.5 13 12.5 18 12.5C23 12.5 25.5 23.5 30 23.5"
          stroke="#F3EDE2"
          strokeOpacity="0.9"
          strokeWidth="2.15"
          strokeLinecap="round"
        />
        {/* Under-weave knockout */}
        <path
          d="M12.4 18C14.2 15.8 16 14.8 18 14.8"
          stroke="#1D1D1B"
          strokeWidth="4.8"
          strokeLinecap="round"
        />
        {/* Strand 2: upper ivory wave */}
        <path
          d="M6 12.5C10.5 12.5 13 23.5 18 23.5C23 23.5 25.5 12.5 30 12.5"
          stroke="#F3EDE2"
          strokeOpacity="0.56"
          strokeWidth="2.15"
          strokeLinecap="round"
        />
        {/* Center weave knockout */}
        <path
          d="M14.5 18H21.5"
          stroke="#1D1D1B"
          strokeWidth="4.6"
          strokeLinecap="round"
        />
        {/* Strand 3: central muted amber broadcast line */}
        <path
          d="M5.5 18C9.8 18 12.6 15.2 18 18C23.4 20.8 26.2 18 30.5 18"
          stroke="#D4A359"
          strokeWidth="2.35"
          strokeLinecap="round"
        />
      </svg>
      {showWordmark && <span className="airloom-wordmark">Airloom</span>}
    </div>
  );
}
