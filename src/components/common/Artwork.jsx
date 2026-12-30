/**
 * Glossy 3D Blood Drop with medical cross (+) used in logo, banners & My Posts header.
 */
export function BloodDropLogo({ size = 40, showCross = true, idSuffix = 'logo' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`dropMain-${idSuffix}`} cx="36%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#FF6B79" />
          <stop offset="42%" stopColor="#F00018" />
          <stop offset="85%" stopColor="#A80010" />
          <stop offset="100%" stopColor="#6D0009" />
        </radialGradient>
        <radialGradient id={`dropGloss-${idSuffix}`} cx="32%" cy="28%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <filter id={`dropShadow-${idSuffix}`} x="-20%" y="-20%" width="140%" height="145%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#D80016" floodOpacity="0.55" />
        </filter>
      </defs>
      <g filter={`url(#dropShadow-${idSuffix})`}>
        <path
          d="M32 5C32 5 11 26.5 11 41C11 52.598 20.402 60 32 60C43.598 60 53 52.598 53 41C53 26.5 32 5 32 5Z"
          fill={`url(#dropMain-${idSuffix})`}
        />
        <ellipse
          cx="23.5"
          cy="32"
          rx="6.5"
          ry="11"
          transform="rotate(-24 23.5 32)"
          fill={`url(#dropGloss-${idSuffix})`}
        />
        {showCross && (
          <path
            d="M28.5 33H35.5V39.5H42V46.5H35.5V53H28.5V46.5H22V39.5H28.5V33Z"
            fill="#FFFFFF"
            transform="translate(0, -1)"
          />
        )}
      </g>
    </svg>
  );
}

/**
 * Animated glowing ECG heartbeat wave line.
 */
export function EcgLine({ className = '', stroke = '#FF2A3D', opacity = 0.85 }) {
  return (
    <svg
      className={className}
      viewBox="0 0 600 90"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ecgFade" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={stroke} stopOpacity="0" />
          <stop offset="22%" stopColor={stroke} stopOpacity={opacity} />
          <stop offset="78%" stopColor={stroke} stopOpacity={opacity} />
          <stop offset="100%" stopColor={stroke} stopOpacity="0.15" />
        </linearGradient>
        <filter id="ecgGlow" x="-10%" y="-40%" width="120%" height="180%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d="M0 54 H185 L202 54 L214 34 L228 69 L246 14 L264 78 L279 44 L294 54 H390 L405 54 L417 38 L430 66 L444 26 L458 70 L470 48 L484 54 H600"
        stroke="url(#ecgFade)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#ecgGlow)"
      />
    </svg>
  );
}

/**
 * Sweeping silk wave background ribbons for glossy banners.
 */
export function BannerWaves({ theme = 'dark' }) {
  const isDark = theme === 'dark';
  return (
    <svg
      viewBox="0 0 1000 300"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    >
      <defs>
        <linearGradient id={`waveBg-${theme}`} x1="0%" y1="0%" x2="100%" y2="100%">
          {isDark ? (
            <>
              <stop offset="0%" stopColor="#9E0010" />
              <stop offset="48%" stopColor="#560008" />
              <stop offset="100%" stopColor="#140305" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#FFE1E6" />
              <stop offset="52%" stopColor="#FFF5F6" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </>
          )}
        </linearGradient>
        <linearGradient id={`waveRibbon1-${theme}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FF1F34" stopOpacity={isDark ? '0.45' : '0.88'} />
          <stop offset="50%" stopColor="#D60015" stopOpacity={isDark ? '0.62' : '0.94'} />
          <stop offset="100%" stopColor="#8A000E" stopOpacity={isDark ? '0.5' : '0.86'} />
        </linearGradient>
        <linearGradient id={`waveRibbon2-${theme}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FF5263" stopOpacity={isDark ? '0.28' : '0.42'} />
          <stop offset="100%" stopColor="#C40014" stopOpacity={isDark ? '0.45' : '0.65'} />
        </linearGradient>
        <radialGradient id={`bannerSpot-${theme}`} cx="78%" cy="46%" r="44%">
          <stop offset="0%" stopColor={isDark ? '#FF1F35' : '#FFC5CF'} stopOpacity={isDark ? '0.58' : '0.55'} />
          <stop offset="100%" stopColor="transparent" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1000" height="300" fill={`url(#waveBg-${theme})`} />
      <rect width="1000" height="300" fill={`url(#bannerSpot-${theme})`} />

      {/* Subtle diagonal soft gloss streaks */}
      <path
        d="M-60 90 Q320 -40 720 140 T1060 40 L1060 0 L-60 0 Z"
        fill={isDark ? 'rgba(255,60,80,0.08)' : 'rgba(255,255,255,0.55)'}
      />

      {/* Sweeping bottom crimson silk waves */}
      <path
        d="M0 248 Q190 198 390 250 T820 228 T1000 205 L1000 300 L0 300 Z"
        fill={`url(#waveRibbon2-${theme})`}
      />
      <path
        d="M0 264 Q240 296 470 254 T1000 248 L1000 300 L0 300 Z"
        fill={`url(#waveRibbon1-${theme})`}
      />
    </svg>
  );
}

/**
 * Glossy 3D Medical Blood Bag Illustration (Home Banner & Empty State).
 */
export function BloodBagIllustration({ size = 210, idSuffix = 'bag', floatingHearts = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`bagHalo-${idSuffix}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF2A3D" stopOpacity="0.52" />
          <stop offset="65%" stopColor="#FF2A3D" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#FF2A3D" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`bagShell-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
          <stop offset="48%" stopColor="#F5D7DC" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#D78E9A" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id={`bagLiquid-${idSuffix}`} x1="20%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#FF4154" />
          <stop offset="45%" stopColor="#E00016" />
          <stop offset="100%" stopColor="#8F000E" />
        </linearGradient>
        <linearGradient id={`bagGloss-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <filter id={`bagShadow-${idSuffix}`} x="-20%" y="-20%" width="140%" height="145%">
          <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#6E000B" floodOpacity="0.48" />
        </filter>
      </defs>

      <circle cx="120" cy="120" r="98" fill={`url(#bagHalo-${idSuffix})`} />

      {/* Floating ambient blood drops or hearts */}
      {floatingHearts ? (
        <>
          <path
            d="M44 82 C44 74 33 74 33 83 C33 91 44 98 44 98 C44 98 55 91 55 83 C55 74 44 74 44 82 Z"
            fill="#FF293D"
            opacity="0.92"
          />
          <path
            d="M196 92 C196 86 187 86 187 93 C187 99 196 105 196 105 C196 105 205 99 205 93 C205 86 196 86 196 92 Z"
            fill="#FF4A5B"
            opacity="0.88"
          />
          <path
            d="M188 156 C188 151 180 151 180 157 C180 162 188 167 188 167 C188 167 196 162 196 157 C196 151 188 151 188 156 Z"
            fill="#E00016"
            opacity="0.8"
          />
          <path
            d="M52 146 C52 142 46 142 46 147 C46 151 52 155 52 155 C52 155 58 151 58 147 C58 142 52 142 52 146 Z"
            fill="#FF5B6B"
            opacity="0.72"
          />
        </>
      ) : (
        <>
          <path
            d="M48 64 C48 64 33 82 33 92 C33 100.3 39.7 107 48 107 C56.3 107 63 100.3 63 92 C63 82 48 64 48 64 Z"
            fill="#FF293D"
            opacity="0.92"
          />
          <path
            d="M196 76 C196 76 186 88 186 95 C186 100.5 190.5 105 196 105 C201.5 105 206 100.5 206 95 C206 88 196 76 196 76 Z"
            fill="#FF4A5B"
            opacity="0.75"
          />
          <path
            d="M54 148 C54 148 45 158 45 164 C45 169 49 173 54 173 C59 173 63 169 63 164 C63 158 54 148 54 148 Z"
            fill="#FF5565"
            opacity="0.62"
          />
        </>
      )}

      {/* Tilted Blood Bag */}
      <g transform="rotate(10 120 120)" filter={`url(#bagShadow-${idSuffix})`}>
        {/* Hanging loop */}
        <path
          d="M104 34 C104 20 136 20 136 34"
          stroke="#FFFFFF"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.88"
        />
        <rect x="94" y="32" width="52" height="14" rx="7" fill="#E8CFD4" opacity="0.92" />

        {/* Outer translucent pouch */}
        <rect
          x="68"
          y="42"
          width="104"
          height="136"
          rx="26"
          fill={`url(#bagShell-${idSuffix})`}
          stroke="rgba(255,255,255,0.85)"
          strokeWidth="3"
        />

        {/* Inner crimson blood liquid */}
        <rect x="78" y="64" width="84" height="104" rx="18" fill={`url(#bagLiquid-${idSuffix})`} />

        {/* Highlight sheen */}
        <rect
          x="84"
          y="70"
          width="16"
          height="84"
          rx="8"
          fill={`url(#bagGloss-${idSuffix})`}
        />

        {/* Crisp white cross */}
        <path
          d="M112 94 H128 V110 H144 V126 H128 V142 H112 V126 H96 V110 H112 V94 Z"
          fill="#FFFFFF"
        />

        {/* Bottom tube port */}
        <rect x="111" y="176" width="18" height="16" rx="5" fill="#F2CFD5" />
        <path
          d="M120 192 C120 212 104 218 88 220"
          stroke="#E30017"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Cradling Hand + Glowing Blood Drop Illustration (Find Donor, Donate Blood, Be a Hero).
 */
export function GlowingDropHandsIllustration({ size = 200, variant = 'single', idSuffix = 'hand' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`halo-${idSuffix}`} cx="50%" cy="42%" r="48%">
          <stop offset="0%" stopColor="#FF3347" stopOpacity="0.62" />
          <stop offset="58%" stopColor="#FF1A30" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FF1A30" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`drop-${idSuffix}`} cx="34%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FF7C88" />
          <stop offset="38%" stopColor="#EE0018" />
          <stop offset="86%" stopColor="#9C000E" />
          <stop offset="100%" stopColor="#650009" />
        </radialGradient>
        <linearGradient id={`skin-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD2BC" />
          <stop offset="55%" stopColor="#EFA284" />
          <stop offset="100%" stopColor="#C96F56" />
        </linearGradient>
        <filter id={`dropGlow-${idSuffix}`} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#D50015" floodOpacity="0.58" />
        </filter>
      </defs>

      {/* Halo glow */}
      <circle cx="120" cy="96" r="82" fill={`url(#halo-${idSuffix})`} />

      {/* Floating hearts */}
      <path
        d="M66 64 C66 57 56 57 56 65 C56 72 66 78 66 78 C66 78 76 72 76 65 C76 57 66 57 66 64 Z"
        fill="#FF2E42"
        opacity="0.92"
      />
      <path
        d="M178 72 C178 66 170 66 170 73 C170 79 178 84 178 84 C178 84 186 79 186 73 C186 66 178 66 178 72 Z"
        fill="#FF4A5C"
        opacity="0.88"
      />
      <path
        d="M168 118 C168 114 162 114 162 119 C162 123 168 127 168 127 C168 127 174 123 174 119 C174 114 168 114 168 118 Z"
        fill="#E00016"
        opacity="0.72"
      />

      {/* Big glossy 3D blood drop */}
      <g filter={`url(#dropGlow-${idSuffix})`}>
        <path
          d="M120 26 C120 26 78 70 78 102 C78 125.2 96.8 144 120 144 C143.2 144 162 125.2 162 102 C162 70 120 26 120 26 Z"
          fill={`url(#drop-${idSuffix})`}
        />
        <ellipse
          cx="103"
          cy="86"
          rx="11"
          ry="21"
          transform="rotate(-24 103 86)"
          fill="#FFFFFF"
          opacity="0.45"
        />
        <path
          d="M113 84 H127 V98 H141 V112 H127 V126 H113 V112 H99 V98 H113 V84 Z"
          fill="#FFFFFF"
        />
      </g>

      {/* Stylized cradling hands */}
      {variant === 'cupped' ? (
        <g>
          <path
            d="M42 150 C52 136 68 140 84 152 L116 172 C122 176 118 186 108 186 L68 180 C52 177 36 164 42 150 Z"
            fill={`url(#skin-${idSuffix})`}
          />
          <path
            d="M198 150 C188 136 172 140 156 152 L124 172 C118 176 122 186 132 186 L172 180 C188 177 204 164 198 150 Z"
            fill={`url(#skin-${idSuffix})`}
          />
          <path
            d="M40 176 L92 184 L88 206 L34 198 Z"
            fill="#C96F56"
            opacity="0.95"
          />
          <path
            d="M200 176 L148 184 L152 206 L206 198 Z"
            fill="#C96F56"
            opacity="0.95"
          />
        </g>
      ) : (
        <g>
          {/* Open upturned hand reaching from bottom-left */}
          <path
            d="M26 176 L72 162 C88 156 110 154 128 156 C146 158 164 152 174 150 C182 148 186 158 178 164 L152 176 C138 182 114 188 86 188 L30 198 Z"
            fill={`url(#skin-${idSuffix})`}
          />
          <path
            d="M66 162 C78 148 94 146 110 152 L128 158"
            stroke="#C76A51"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            d="M22 174 L58 165 L64 196 L26 204 Z"
            fill="#BA5E47"
            opacity="0.92"
          />
        </g>
      )}
    </svg>
  );
}
