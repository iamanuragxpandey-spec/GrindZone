const INK = "#1c1a17";

// Wobbly underline for a headline word.
export function Squiggle({ className = "" }) {
  return (
    <svg viewBox="0 0 220 14" className={className} fill="none" aria-hidden="true">
      <path
        d="M3 9 C 25 2, 45 13, 68 7 S 112 3, 135 9 S 183 12, 217 5"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Hand-drawn arrow for handwritten notes.
export function CurvyArrow({ className = "" }) {
  return (
    <svg viewBox="0 0 120 90" className={className} fill="none" aria-hidden="true">
      <path d="M6 10 C 40 4, 92 20, 96 70" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      <path
        d="M80 58 L97 74 L108 52"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Hero picture: a notebook page with a short to-do list.
export function NotebookPage({ className = "" }) {
  return (
    <svg
      viewBox="0 0 440 410"
      className={className}
      role="img"
      aria-label="A notebook page with a short to-do list, two items ticked off and a plus 10 XP stamp"
    >
      <g transform="rotate(-3 220 200)">
        <rect x="40" y="24" width="360" height="350" rx="10" fill="#fffaf0" stroke={INK} strokeWidth="3" />
        {[90, 130, 170, 210, 250, 290, 330].map((y) => (
          <line key={y} x1="70" y1={y} x2="380" y2={y} stroke="#dcd2bc" strokeWidth="2" />
        ))}
        <line x1="96" y1="40" x2="96" y2="360" stroke="#f08a8a" strokeWidth="2" />
        {[70, 110, 150, 190, 230, 270, 310, 350].map((y) => (
          <circle key={y} cx="56" cy={y} r="6" fill="#f5efe1" stroke={INK} strokeWidth="2.5" />
        ))}

        <text x="112" y="76" fontFamily="Caveat, cursive" fontSize="40" fontWeight="600" fill={INK}>
          Today
        </text>
        <path d="M110 86 C 140 80, 172 90, 208 83" stroke="#6a4cf5" strokeWidth="4" strokeLinecap="round" fill="none" />

        <rect x="110" y="106" width="22" height="22" rx="3" fill="none" stroke={INK} strokeWidth="2.5" />
        <path d="M114 118 L121 125 L133 103" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <text x="146" y="126" fontFamily="Caveat, cursive" fontSize="28" fontWeight="600" fill="#5b564c">
          Notes: DBMS chapter 3
        </text>
        <line x1="146" y1="117" x2="338" y2="117" stroke="#5b564c" strokeWidth="2.5" />

        <rect x="110" y="146" width="22" height="22" rx="3" fill="none" stroke={INK} strokeWidth="2.5" />
        <path d="M114 158 L121 165 L133 143" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <text x="146" y="166" fontFamily="Caveat, cursive" fontSize="28" fontWeight="600" fill="#5b564c">
          Math quiz of the day
        </text>
        <line x1="146" y1="157" x2="318" y2="157" stroke="#5b564c" strokeWidth="2.5" />

        <rect x="142" y="186" width="200" height="28" rx="4" fill="#ffd166" opacity="0.8" />
        <rect x="110" y="186" width="22" height="22" rx="3" fill="none" stroke={INK} strokeWidth="2.5" />
        <text x="146" y="206" fontFamily="Caveat, cursive" fontSize="28" fontWeight="600" fill={INK}>
          Revise 20 flashcards
        </text>

        <g transform="rotate(-12 296 290)">
          <circle cx="296" cy="290" r="44" fill="none" stroke="#6a4cf5" strokeWidth="4" />
          <circle cx="296" cy="290" r="37" fill="none" stroke="#6a4cf5" strokeWidth="1.5" />
          <text x="296" y="292" textAnchor="middle" fontFamily="Caveat, cursive" fontSize="30" fontWeight="600" fill="#6a4cf5">
            +10 XP
          </text>
          <text x="296" y="312" textAnchor="middle" fontFamily="Caveat, cursive" fontSize="20" fontWeight="600" fill="#6a4cf5">
            +5 coins
          </text>
        </g>
      </g>

      <g transform="translate(150 392) rotate(-18)">
        <rect x="0" y="0" width="130" height="18" fill="#ffd166" stroke={INK} strokeWidth="2.5" />
        <polygon points="0,0 -28,9 0,18" fill="#f1d7b0" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <polygon points="-28,9 -20,6 -20,12" fill={INK} />
        <rect x="130" y="0" width="16" height="18" fill="#f08a8a" stroke={INK} strokeWidth="2.5" />
      </g>
    </svg>
  );
}

export function GoalDoodle({ className = "" }) {
  const INK = "currentColor";
  return (
    <svg viewBox="0 0 96 96" className={`text-ink ${className}`} fill="none" aria-hidden="true">
      <path d="M12 76 C 30 72, 50 78, 84 70" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M26 54 L60 18 L74 32 L40 68 Z" fill="#ffd166" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M26 54 L18 78 L40 68" fill="#fffaf0" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M56 22 L70 36" stroke={INK} strokeWidth="3" />
    </svg>
  );
}

export function ChallengeDoodle({ className = "" }) {
  const INK = "currentColor";
  return (
    <svg viewBox="0 0 96 96" className={`text-ink ${className}`} fill="none" aria-hidden="true">
      <path
        d="M48 12 C 68 12, 78 28, 72 44 C 68 54, 60 58, 60 68 L36 68 C 36 58, 28 54, 24 44 C 18 28, 28 12, 48 12 Z"
        fill="#ffd166"
        stroke={INK}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M38 76 L58 76 M42 84 L54 84" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M40 40 C 44 34, 52 34, 56 40" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M10 30 L18 34 M86 30 L78 34 M48 2 L48 8" stroke="#6a4cf5" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function LevelDoodle({ className = "" }) {
  const INK = "currentColor";
  return (
    <svg viewBox="0 0 96 96" className={`text-ink ${className}`} fill="none" aria-hidden="true">
      <path
        d="M10 84 L10 66 L34 66 L34 48 L58 48 L58 30 L86 30 L86 84 Z"
        fill="#fffaf0"
        stroke={INK}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M72 6 L76 15 L86 16 L79 23 L81 33 L72 28 L63 33 L65 23 L58 16 L68 15 Z"
        fill="#ffd166"
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}