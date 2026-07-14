import type { Emotion } from '@shared/types'

interface WalkingAvatarProps {
  emotion: Emotion
  name: string
  walking?: boolean
  size?: 'md' | 'lg'
}

/** Illustrated human companion with a real walk cycle (SVG + CSS). */
export function WalkingAvatarSvg({
  emotion,
  name,
  walking = true,
  size = 'lg'
}: WalkingAvatarProps): React.JSX.Element {
  return (
    <div
      className={`char char-${size}${walking ? ' is-walking' : ''} emotion-${emotion}`}
      role="img"
      aria-label={`${name} is ${emotion}${walking ? ' and walking' : ''}`}
    >
      <svg className="char-svg" viewBox="0 0 160 220" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f7d3b0" />
            <stop offset="100%" stopColor="#e8b48a" />
          </linearGradient>
          <linearGradient id="hair" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3a2a22" />
            <stop offset="100%" stopColor="#1c1410" />
          </linearGradient>
          <linearGradient id="hoodie" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4db38a" />
            <stop offset="100%" stopColor="#2d7a55" />
          </linearGradient>
          <linearGradient id="pants" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3d5260" />
            <stop offset="100%" stopColor="#243642" />
          </linearGradient>
          <radialGradient id="ground" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(20,40,50,0.35)" />
            <stop offset="100%" stopColor="rgba(20,40,50,0)" />
          </radialGradient>
          <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodOpacity="0.22" />
          </filter>
        </defs>

        <ellipse className="char-shadow" cx="80" cy="208" rx="38" ry="8" fill="url(#ground)" />

        <g className="char-body" filter="url(#soft)">
          {/* Back arm */}
          <g className="limb arm-back">
            <path
              d="M78 95 C70 108 66 122 64 136"
              fill="none"
              stroke="url(#skin)"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <circle cx="64" cy="138" r="6.5" fill="url(#skin)" />
          </g>

          {/* Back leg */}
          <g className="limb leg-back">
            <path
              d="M82 140 C78 158 74 176 78 192"
              fill="none"
              stroke="url(#pants)"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <ellipse className="shoe" cx="86" cy="196" rx="12" ry="6" fill="#1a2228" />
          </g>

          {/* Torso */}
          <path
            className="torso"
            d="M58 88 C58 78 68 72 80 72 C92 72 102 78 102 88 L104 138 C104 146 96 152 80 152 C64 152 56 146 56 138 Z"
            fill="url(#hoodie)"
          />
          <path
            d="M66 78 C70 70 90 70 94 78"
            fill="none"
            stroke="#3d9a6a"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.55"
          />

          {/* Front leg */}
          <g className="limb leg-front">
            <path
              d="M78 140 C82 158 86 176 82 192"
              fill="none"
              stroke="url(#pants)"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <ellipse className="shoe" cx="74" cy="196" rx="12" ry="6" fill="#12181d" />
          </g>

          {/* Front arm */}
          <g className="limb arm-front">
            <path
              d="M82 95 C90 108 94 122 96 136"
              fill="none"
              stroke="url(#skin)"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <circle cx="96" cy="138" r="6.5" fill="url(#skin)" />
          </g>

          {/* Neck */}
          <rect x="74" y="62" width="12" height="14" rx="4" fill="url(#skin)" />

          {/* Head */}
          <g className="head">
            <ellipse cx="80" cy="42" rx="28" ry="30" fill="url(#skin)" />
            <path
              d="M52 40 C52 18 68 10 80 10 C96 10 108 20 108 38 C108 28 98 22 90 20 C78 18 64 24 58 34 Z"
              fill="url(#hair)"
            />
            <path d="M52 42 C48 52 50 62 56 66" fill="url(#hair)" />
            <ellipse cx="58" cy="46" rx="4" ry="5" fill="url(#skin)" />
            <ellipse cx="102" cy="46" rx="4" ry="5" fill="url(#skin)" />

            {/* Face by emotion */}
            <g className="face face-happy">
              <ellipse cx="70" cy="44" rx="3.2" ry="3.8" fill="#2a3a40" />
              <ellipse cx="90" cy="44" rx="3.2" ry="3.8" fill="#2a3a40" />
              <path d="M72 56 Q80 64 88 56" fill="none" stroke="#c45c5c" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="64" cy="50" r="3" fill="#f2a08a" opacity="0.45" />
              <circle cx="96" cy="50" r="3" fill="#f2a08a" opacity="0.45" />
            </g>
            <g className="face face-excited">
              <path d="M66 44 L70 40 L74 44" fill="none" stroke="#2a3a40" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M86 44 L90 40 L94 44" fill="none" stroke="#2a3a40" strokeWidth="2.2" strokeLinecap="round" />
              <ellipse cx="80" cy="58" rx="7" ry="5" fill="#c45c5c" />
            </g>
            <g className="face face-sleepy">
              <path d="M66 45 Q70 42 74 45" fill="none" stroke="#2a3a40" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M86 45 Q90 42 94 45" fill="none" stroke="#2a3a40" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M74 56 Q80 58 86 56" fill="none" stroke="#8a6a5a" strokeWidth="2" strokeLinecap="round" />
              <path d="M98 36 Q104 32 108 38" fill="none" stroke="#7eb8a8" strokeWidth="1.6" opacity="0.7" />
            </g>
            <g className="face face-disappointed">
              <ellipse cx="70" cy="46" rx="3" ry="3.4" fill="#2a3a40" />
              <ellipse cx="90" cy="46" rx="3" ry="3.4" fill="#2a3a40" />
              <path d="M72 60 Q80 54 88 60" fill="none" stroke="#8a6a5a" strokeWidth="2.2" strokeLinecap="round" />
            </g>
            <g className="face face-angry">
              <path d="M64 40 L76 44" stroke="#2a3a40" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M96 40 L84 44" stroke="#2a3a40" strokeWidth="2.4" strokeLinecap="round" />
              <ellipse cx="70" cy="48" rx="3" ry="2.6" fill="#2a3a40" />
              <ellipse cx="90" cy="48" rx="3" ry="2.6" fill="#2a3a40" />
              <path d="M74 60 L86 60" stroke="#6a3030" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  )
}
