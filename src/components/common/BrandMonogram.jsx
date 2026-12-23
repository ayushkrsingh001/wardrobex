/**
 * BrandMonogram
 * Official WardrobeX Parul University Circle Emblem & serif wordmark
 * adapted from Stitch images/wardrobex-pu-emblem.svg.
 */
export default function BrandMonogram({
  size = 32,
  showWordmark = true,
  showTagline = false,
  stacked = false,
  inverse = false,
  className = '',
}) {
  const wordmarkColor = inverse ? '#FAF7F2' : 'var(--text-primary)';
  const taglineColor = inverse ? '#C9A96E' : 'var(--accent-gold-dark, #856834)';

  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        flexDirection: stacked ? 'column' : 'row',
        alignItems: 'center',
        gap: stacked ? '8px' : '10px',
        textDecoration: 'none',
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <circle cx="60" cy="60" r="56" fill="#111111" />
        <circle cx="60" cy="60" r="51" stroke="#C9A96E" strokeWidth="1.35" />
        <circle
          cx="60"
          cy="60"
          r="45.5"
          stroke="#C9A96E"
          strokeWidth="0.7"
          strokeOpacity="0.55"
          strokeDasharray="2.5 2.5"
        />
        <path
          d="M60 29 C60 24.4 63.9 21.5 67.8 22.9 C71 24.1 72.1 28.3 69.3 31.1 L60 37.8"
          stroke="#C9A96E"
          strokeWidth="2.15"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M29 52.5 L60 37.8 L91 52.5"
          stroke="#C9A96E"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M33 57.5 L43.8 85.5 L60 61.2 L76.2 85.5 L87 57.5"
          stroke="#FAF7F2"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M47.5 57.5 L72.5 85.5 M72.5 57.5 L47.5 85.5"
          stroke="#C9A96E"
          strokeWidth="2.15"
          strokeLinecap="round"
        />
        <path d="M60 92.5 L63.8 96.3 L60 100.1 L56.2 96.3 Z" fill="#C9A96E" />
      </svg>
      {showWordmark && (
        <span
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: stacked ? 'center' : 'flex-start',
            lineHeight: 1,
            gap: showTagline ? '4px' : '0',
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-serif, 'Playfair Display', Georgia, serif)",
              fontSize: size >= 40 ? '24px' : '20px',
              fontWeight: 500,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: wordmarkColor,
            }}
          >
            WardrobeX
          </span>
          {showTagline && (
            <span
              style={{
                fontFamily: "var(--font-body, 'Plus Jakarta Sans', sans-serif)",
                fontSize: '10px',
                fontWeight: 600,
                letterSpacing: '1.8px',
                textTransform: 'uppercase',
                color: taglineColor,
              }}
            >
              Parul University
            </span>
          )}
        </span>
      )}
    </span>
  );
}
