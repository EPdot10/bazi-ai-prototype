// Original illustrations drawn for MING. Pure SVG, free to use commercially.
import type { Element } from '@/lib/content/day-masters';

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

export function Seal({ char = '命', size = 36, className = '' }: { char?: string; size?: number; className?: string }) {
  return (
    <svg aria-hidden className={className} height={size} viewBox="0 0 40 40" width={size}>
      <path
        d="M3 4.5 Q3 3 4.6 3 L35.2 3.4 Q37 3.5 36.9 5.2 L36.6 35.3 Q36.5 37 34.8 37 L4.9 36.6 Q3.2 36.5 3.2 34.9 Z"
        fill="#c2402f"
      />
      <path d="M6 6.2 L34 6.4 L33.8 33.8 L6.2 33.6 Z" fill="none" stroke="#f6f8f2" strokeOpacity=".55" strokeWidth=".8" />
      <text
        dominantBaseline="central"
        fill="#f6f8f2"
        fontFamily="var(--font-han)"
        fontSize="22"
        fontWeight="700"
        textAnchor="middle"
        x="20"
        y="20.5"
      >
        {char}
      </text>
    </svg>
  );
}

/** Layered ink-wash mountains with mist. */
export function InkMountains({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden className={className} preserveAspectRatio="xMidYMax slice" viewBox="0 0 800 420">
      <defs>
        <linearGradient id="mFar" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1f2a44" stopOpacity=".22" />
          <stop offset="1" stopColor="#1f2a44" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="mMid" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1f2a44" stopOpacity=".45" />
          <stop offset=".8" stopColor="#1f2a44" stopOpacity=".04" />
        </linearGradient>
        <linearGradient id="mNear" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1f2a44" stopOpacity=".85" />
          <stop offset="1" stopColor="#1f2a44" stopOpacity=".2" />
        </linearGradient>
        <filter id="inkBlur">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
      </defs>
      <circle cx="590" cy="120" fill="#c2402f" opacity=".9" r="46" />
      <path
        d="M0 250 C70 210 110 170 160 180 C210 190 230 120 290 110 C340 100 360 170 410 160 C470 148 500 70 560 80 C620 90 650 170 720 160 C760 155 790 140 800 150 L800 420 L0 420 Z"
        fill="url(#mFar)"
        filter="url(#inkBlur)"
      />
      <path
        d="M0 300 C60 280 90 230 150 236 C210 242 220 200 270 196 C330 190 350 260 420 250 C480 242 500 190 560 196 C630 204 650 270 720 262 C760 258 785 240 800 246 L800 420 L0 420 Z"
        fill="url(#mMid)"
      />
      <path
        d="M0 360 C50 340 90 300 140 310 C190 320 210 290 250 300 C300 312 330 350 390 344 C450 338 470 300 520 306 C580 312 610 356 680 352 C730 350 770 330 800 336 L800 420 L0 420 Z"
        fill="url(#mNear)"
      />
      <g fill="#f6f8f2" opacity=".55">
        <ellipse cx="220" cy="270" rx="170" ry="10" />
        <ellipse cx="600" cy="300" rx="190" ry="9" />
      </g>
      <g stroke="#1f2a44" strokeLinecap="round" strokeOpacity=".7" strokeWidth="1.4">
        <path d="M470 70 q6 -5 12 0 q6 -5 12 0" fill="none" />
        <path d="M505 92 q4 -4 9 0 q4 -4 9 0" fill="none" />
      </g>
    </svg>
  );
}

/** Ring of the ten Heavenly Stems around the twelve Earthly Branches. */
export function StemRing({ highlight, className = '' }: { highlight?: string; className?: string }) {
  return (
    <svg aria-hidden className={className} viewBox="0 0 400 400">
      <circle cx="200" cy="200" fill="none" r="188" stroke="#b08d4a" strokeOpacity=".55" />
      <circle cx="200" cy="200" fill="none" r="150" stroke="#1f2a44" strokeOpacity=".14" />
      <circle cx="200" cy="200" fill="none" r="112" stroke="#b08d4a" strokeDasharray="2 6" strokeOpacity=".6" />
      <g className="stem-ring">
        {STEMS.map((stem, index) => {
          const angle = (index / STEMS.length) * Math.PI * 2 - Math.PI / 2;
          const x = Math.round((200 + Math.cos(angle) * 169) * 100) / 100;
          const y = Math.round((200 + Math.sin(angle) * 169) * 100) / 100;
          const active = stem === highlight;
          return (
            <g key={stem}>
              {active ? <circle cx={x} cy={y} fill="#c2402f" r="17" /> : null}
              <text
                dominantBaseline="central"
                fill={active ? '#f6f8f2' : '#1f2a44'}
                fontFamily="var(--font-han)"
                fontSize="20"
                fontWeight="500"
                textAnchor="middle"
                x={x}
                y={y + 1}
              >
                {stem}
              </text>
            </g>
          );
        })}
      </g>
      <g>
        {BRANCHES.map((branch, index) => {
          const angle = (index / BRANCHES.length) * Math.PI * 2 - Math.PI / 2;
          return (
            <text
              dominantBaseline="central"
              fill="#1f2a44"
              fillOpacity=".55"
              fontFamily="var(--font-han)"
              fontSize="15"
              key={branch}
              textAnchor="middle"
              x={Math.round((200 + Math.cos(angle) * 131) * 100) / 100}
              y={Math.round((200 + Math.sin(angle) * 131) * 100) / 100}
            >
              {branch}
            </text>
          );
        })}
      </g>
    </svg>
  );
}

/** Decorative motif per element, used behind the giant Day Master glyph. */
export function ElementMotif({ element, color = '#fff', className = '' }: { element: Element; color?: string; className?: string }) {
  const common = { fill: 'none', stroke: color, strokeLinecap: 'round' as const };
  return (
    <svg aria-hidden className={className} preserveAspectRatio="xMidYMid slice" viewBox="0 0 300 400">
      {element === 'wood' ? (
        <g {...common} strokeOpacity=".22" strokeWidth="3">
          {[30, 70, 115, 160, 210, 255].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 400 L${x + (i % 2 ? 6 : -4)} ${60 + i * 18}`} />
              {[0, 1, 2, 3].map((k) => (
                <path d={`M${x - 8} ${330 - k * 70 - i * 6} h16`} key={k} strokeWidth="2" />
              ))}
              <path d={`M${x} ${120 + i * 14} q24 -18 40 -10`} strokeWidth="2" />
            </g>
          ))}
        </g>
      ) : null}
      {element === 'fire' ? (
        <g {...common} strokeOpacity=".24">
          <circle cx="220" cy="110" fill={color} fillOpacity=".14" r="70" stroke="none" />
          {Array.from({ length: 18 }).map((_, i) => {
            const a = (i / 18) * Math.PI * 2;
            return (
              <path
                d={`M${(220 + Math.cos(a) * 88).toFixed(2)} ${(110 + Math.sin(a) * 88).toFixed(2)} L${(220 + Math.cos(a) * 128).toFixed(2)} ${(110 + Math.sin(a) * 128).toFixed(2)}`}
                key={i}
                strokeWidth="2.5"
              />
            );
          })}
          <path d="M20 360 q20 -40 0 -70 q40 20 30 70 M70 380 q24 -60 0 -110 q60 40 36 110" strokeWidth="2.5" />
        </g>
      ) : null}
      {element === 'earth' ? (
        <g {...common} strokeOpacity=".22" strokeWidth="2.5">
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <path d={`M-10 ${180 + k * 40} C60 ${150 + k * 40} 120 ${200 + k * 40} 180 ${170 + k * 40} S280 ${190 + k * 40} 320 ${165 + k * 40}`} key={k} />
          ))}
          <path d="M40 170 L120 70 L170 130 L210 90 L280 170" strokeWidth="3" />
        </g>
      ) : null}
      {element === 'metal' ? (
        <g {...common} strokeOpacity=".22">
          {[30, 60, 90, 120, 150].map((r) => (
            <circle cx="210" cy="120" key={r} r={r} strokeWidth={r === 90 ? 3 : 1.5} />
          ))}
          <rect height="34" strokeWidth="2" width="34" x="193" y="103" />
          <path d="M0 330 L300 290 M0 360 L300 320" strokeWidth="2" />
        </g>
      ) : null}
      {element === 'water' ? (
        <g {...common} strokeOpacity=".24" strokeWidth="2.5">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
            <path
              d={`M-20 ${110 + k * 38} q25 -18 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0`}
              key={k}
              strokeOpacity={0.1 + (k % 3) * 0.08}
            />
          ))}
        </g>
      ) : null}
    </svg>
  );
}

/** A two-character seal for a year, e.g. 丁未, carved in cinnabar. */
export function YearSeal({ stem, branch, className = '' }: { stem: string; branch: string; className?: string }) {
  return (
    <svg aria-hidden className={className} viewBox="0 0 220 220">
      <g transform="rotate(-4 110 110)">
        <path d="M14 20 Q14 12 22 12 L196 14 Q206 14 206 24 L204 198 Q204 207 195 207 L24 205 Q14 205 14 196 Z" fill="#c2402f" />
        <path d="M30 28 L190 30 L189 190 L30 189 Z" fill="none" stroke="#f6f8f2" strokeOpacity=".7" strokeWidth="3" />
        <text dominantBaseline="central" fill="#f6f8f2" fontFamily="var(--font-han)" fontSize="74" fontWeight="700" textAnchor="middle" x="110" y="70">{stem}</text>
        <text dominantBaseline="central" fill="#f6f8f2" fontFamily="var(--font-han)" fontSize="74" fontWeight="700" textAnchor="middle" x="110" y="150">{branch}</text>
        <circle cx="52" cy="176" fill="#e8ece3" opacity=".25" r="4" />
        <circle cx="176" cy="44" fill="#e8ece3" opacity=".2" r="3" />
      </g>
    </svg>
  );
}
