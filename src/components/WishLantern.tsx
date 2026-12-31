import { motion } from 'motion/react'

export interface LanternData {
  id: number
  text: string
  x: number
  drift: number
  scale: number
}

export default function WishLantern({
  lantern,
}: {
  lantern: LanternData
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 120, scale: 0.72, x: 0, rotate: 0 }}
      animate={{
        opacity: [0, 1, 1, 0.92, 0],
        y: [120, 40, -140, -340, -560],
        x: [0, lantern.drift * 0.4, -lantern.drift * 0.55, lantern.drift * 0.75, -lantern.drift * 0.3],
        rotate: [0, 3.5, -3, 2.5, -2],
        scale: [0.72 * lantern.scale, 1.08 * lantern.scale, 0.96 * lantern.scale, 0.74 * lantern.scale, 0.48 * lantern.scale],
      }}
      exit={{ opacity: 0 }}
      transition={{
        duration: 8.5,
        times: [0, 0.14, 0.42, 0.74, 1],
        ease: [0.22, 0.61, 0.36, 1],
      }}
      style={{ left: `${lantern.x}%` }}
      className="pointer-events-none absolute bottom-[22%] -translate-x-1/2 z-30 flex flex-col items-center will-change-transform"
    >
      {/* Warm expanding atmospheric glow halo */}
      <motion.div
        animate={{ opacity: [0.55, 0.85, 0.6], scale: [0.95, 1.15, 0.98] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -inset-10 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 224, 150, 0.48) 0%, rgba(235, 145, 70, 0.18) 45%, transparent 72%)',
        }}
      />

      {/* Detailed Silk Sky Lantern SVG */}
      <div className="relative w-20 h-24 sm:w-24 sm:h-28 drop-shadow-[0_0_24px_rgba(255,190,105,0.55)]">
        <svg viewBox="0 0 100 124" className="w-full h-full overflow-visible" aria-hidden>
          <defs>
            <radialGradient id={`silk-${lantern.id}`} cx="50%" cy="68%" r="58%">
              <stop offset="0%" stopColor="#fffdf2" />
              <stop offset="28%" stopColor="#ffe7a8" />
              <stop offset="62%" stopColor="#efa24d" />
              <stop offset="100%" stopColor="#9e3d28" />
            </radialGradient>
            <radialGradient id={`inner-${lantern.id}`} cx="50%" cy="78%" r="36%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#ffd77a" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#ff9442" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`rim-${lantern.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#4a2216" />
              <stop offset="50%" stopColor="#8a4427" />
              <stop offset="100%" stopColor="#4a2216" />
            </linearGradient>
          </defs>

          {/* Outer warm paper silhouette */}
          <path
            d="M50 8 C28 8 13 24 14 48 C15 70 25 88 30 102 L70 102 C75 88 85 70 86 48 C87 24 72 8 50 8 Z"
            fill={`url(#silk-${lantern.id})`}
          />

          {/* Soft inner candlelight bloom */}
          <path
            d="M50 12 C32 12 18 26 19 48 C20 68 29 85 33 100 L67 100 C71 85 80 68 81 48 C82 26 68 12 50 12 Z"
            fill={`url(#inner-${lantern.id})`}
          />

          {/* Delicate bamboo ribs for realism */}
          <g stroke="#7a321b" strokeOpacity="0.22" strokeWidth="1" fill="none">
            <path d="M50 9 C42 36 42 74 44 102" />
            <path d="M50 9 C58 36 58 74 56 102" />
            <path d="M29 18 C24 44 28 76 35 102" />
            <path d="M71 18 C76 44 72 76 65 102" />
            <path d="M15 44 Q50 52 85 44" />
            <path d="M19 68 Q50 75 81 68" />
          </g>

          {/* Top decorative gold highlight */}
          <ellipse cx="50" cy="10" rx="11" ry="2.2" fill="#ffe7b3" opacity="0.55" />

          {/* Bottom bronze rim opening */}
          <ellipse cx="50" cy="102" rx="20" ry="4.5" fill={`url(#rim-${lantern.id})`} />
          <ellipse cx="50" cy="102" rx="15" ry="2.8" fill="#2c120b" />

          {/* Flickering inner flame */}
          <motion.path
            d="M50 94 C46.5 98 46.5 102 50 103.5 C53.5 102 53.5 98 50 94 Z"
            fill="#fff9e6"
            animate={{ scaleY: [1, 1.24, 0.92, 1.16, 1], opacity: [0.92, 1, 0.85, 1, 0.92] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '50px 102px' }}
          />
        </svg>

        {/* Trailing warm ember sparks drifting downward as the lantern rises */}
        {[0, 1, 2, 3].map(i => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 0, x: 0, scale: 1 }}
            animate={{
              opacity: [0, 0.85, 0],
              y: [4, 34 + i * 10],
              x: [(i % 2 ? 1 : -1) * (4 + i * 3), (i % 2 ? -1 : 1) * (6 + i * 2)],
              scale: [1, 0.2],
            }}
            transition={{
              duration: 1.8 + i * 0.35,
              repeat: Infinity,
              delay: i * 0.42,
              ease: 'easeOut',
            }}
            className="absolute bottom-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#ffe6a8] shadow-[0_0_8px_#ffbe69]"
          />
        ))}
      </div>

      {/* Handwritten glowing wish caption floating beneath the lantern */}
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.96, 0.92, 0] }}
        transition={{ duration: 8.2, times: [0, 0.16, 0.65, 1] }}
        className="mt-2 font-cursive text-[1.45rem] sm:text-[1.65rem] text-[#fff6e5] whitespace-nowrap drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]"
      >
        {lantern.text}
      </motion.span>
    </motion.div>
  )
}
