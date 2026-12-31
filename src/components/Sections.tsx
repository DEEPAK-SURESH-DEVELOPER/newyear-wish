import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { letter, name, secretLetterPS, wishes, year } from '../config/content'
import { firework, heartFirework, roseHeartSplash, sparkle } from '../utils/fx'
import WishLantern, { type LanternData } from './WishLantern'

export function Letter({ chime }: { chime: () => void }) {
  const [open, setOpen] = useState(false)
  const [chars, setChars] = useState(0)
  const [showPS, setShowPS] = useState(false)

  useEffect(() => {
    if (!open || chars >= letter.length) return
    const t = window.setTimeout(() => setChars(chars + 3), 24)
    return () => clearTimeout(t)
  }, [open, chars])

  const openSeal = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setOpen(true)
    chime()
    sparkle(r.left + r.width / 2, r.top + r.height / 2)
  }

  return (
    <section
      id="letter"
      className="relative min-h-[100svh] flex flex-col items-center justify-center px-5 sm:px-6 py-24 sm:py-32 bg-[#07060a]"
    >
      <div className="text-center mb-12 space-y-3">
        <p className="meta-label">A Private Note</p>
        <h2 className="font-serif italic text-[clamp(2.2rem,7.5vw,4.4rem)] leading-none text-[#f6f1ea]">
          Read Between the Lines
        </h2>
      </div>

      <AnimatePresence mode="wait">
        {!open ? (
          <motion.button
            key="envelope"
            type="button"
            onClick={openSeal}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -16 }}
            viewport={{ once: true, amount: 0.4 }}
            whileHover={{ y: -6 }}
            whileTap={{ scale: 0.97 }}
            className="lux-envelope group"
            aria-label="Break the wax seal and open the letter"
          >
            <div className="lux-flap" aria-hidden />
            <span className="wax-seal" aria-hidden>
              ♥
            </span>
            <span className="absolute bottom-5 left-1/2 -translate-x-1/2 font-serif italic text-sm tracking-wide text-[#e8cfa0]/75 whitespace-nowrap">
              Tap the seal to unfold
            </span>
          </motion.button>
        ) : (
          <motion.article
            key="paper"
            initial={{ opacity: 0, y: 50, scale: 0.94, clipPath: 'inset(16% 0% 16% 0% round 28px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, clipPath: 'inset(0% 0% 0% 0% round 28px)' }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => setChars(letter.length)}
            className="lux-paper"
          >
            {/* Inner antique curved border */}
            <div className="lux-paper-inner">
              {/* Delicate old-world corner hearts */}
              <span className="corner-heart top-3 left-4" aria-hidden>♡</span>
              <span className="corner-heart top-3 right-4" aria-hidden>♡</span>
              <span className="corner-heart bottom-3 left-4" aria-hidden>♡</span>
              <span className="corner-heart bottom-3 right-4" aria-hidden>♡</span>

              <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#7a4b3a]/20">
                <span className="font-cursive text-[1.5rem] text-[#7a1b34]">
                  For {name}
                </span>
                <span className="font-serif italic text-sm text-[#6b4d3e]/75">
                  New Year&apos;s Eve
                </span>
              </div>

              <p className="whitespace-pre-wrap font-cursive text-[clamp(1.55rem,4.7vw,2.05rem)] leading-[1.68] text-[#3a251c]">
                {letter.slice(0, chars)}
                {chars < letter.length && <span className="letter-caret">|</span>}
              </p>

              {/* Subtle hidden romantic P.S. revealed only by tapping the tiny heart seal */}
              <div className="mt-8 pt-4 border-t border-[#7a4b3a]/15 flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation()
                    const r = e.currentTarget.getBoundingClientRect()
                    setShowPS(prev => !prev)
                    chime()
                    sparkle(r.left + r.width / 2, r.top)
                  }}
                  aria-label="Tiny wax heart"
                  className="w-10 h-10 rounded-full bg-[#8f1d38]/12 hover:bg-[#8f1d38]/22 text-[#8f1d38] flex items-center justify-center text-lg transition-all hover:scale-110"
                >
                  ♥
                </button>

                <AnimatePresence>
                  {showPS && (
                    <motion.p
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.6 }}
                      className="font-cursive text-center text-[1.35rem] sm:text-[1.5rem] text-[#7a1b34]/90 leading-relaxed max-w-sm"
                    >
                      {secretLetterPS}
                    </motion.p>
                  )}
                </AnimatePresence>

                <span className="font-serif italic text-xs text-[#6b4d3e]/55">
                  {chars < letter.length ? 'Tap paper to reveal all' : ''}
                </span>
              </div>
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </section>
  )
}

export function Wishes() {
  return (
    <section
      id="wishes"
      className="relative py-24 sm:py-32 px-6 sm:px-10 bg-[#07060a]"
    >
      <div className="max-w-3xl mx-auto">
        <div className="mb-14 sm:mb-16 text-center sm:text-left">
          <p className="meta-label mb-3">From the Heart</p>
          <h2 className="font-serif italic text-[clamp(2.2rem,7.5vw,4.5rem)] leading-[1.02] text-[#f6f1ea]">
            What I Wish For Your {year}
          </h2>
        </div>

        <div className="space-y-3">
          {wishes.map((w, i) => (
            <motion.div
              key={w.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
              className="group rounded-3xl border border-[#e8cfa0]/12 bg-[#f6f1ea]/[0.025] hover:bg-[#e8cfa0]/[0.06] hover:border-[#e8cfa0]/30 px-6 py-5 sm:px-7 sm:py-6 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 transition-all duration-300"
            >
              <div className="flex items-center gap-3 sm:w-5/12 shrink-0">
                <span className="text-[#e8cfa0]/65 group-hover:text-[#e8cfa0] transition-colors text-sm">
                  ♡
                </span>
                <h3 className="font-serif italic text-[clamp(1.6rem,4.4vw,2.15rem)] text-[#f6f1ea] group-hover:text-[#e8cfa0] transition-colors">
                  {w.title}
                </h3>
              </div>
              <p className="text-[0.88rem] sm:text-sm font-light leading-relaxed text-[#f6f1ea]/70 sm:w-7/12 pl-6 sm:pl-0">
                {w.text}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Finale({ chime }: { chime: () => void }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const bgY = useTransform(scrollYProgress, [0, 1], ['-10%', '4%'])
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.18, 1.02])

  const [wishText, setWishText] = useState('')
  const [lanterns, setLanterns] = useState<LanternData[]>([])

  const celebrate = () => {
    chime()
    roseHeartSplash(innerWidth * 0.5, innerHeight * 0.58)
    firework(innerWidth * 0.22, innerHeight * 0.26)
    window.setTimeout(() => firework(innerWidth * 0.78, innerHeight * 0.24), 380)
    window.setTimeout(() => heartFirework(innerWidth * 0.5, innerHeight * 0.26), 920)
  }

  const release = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = wishText.trim() || 'Peace & bright days'
    const id = Date.now() + Math.floor(Math.random() * 1000)
    const x = 50
    const drift = (Math.random() < 0.5 ? -1 : 1) * (18 + Math.random() * 16)
    const scale = 0.96 + Math.random() * 0.16

    setLanterns(prev => [...prev, { id, text: clean, x, drift, scale }])
    setWishText('')
    chime()
    // Rose petals splash outward from a heart shape in all directions as the lantern lifts
    roseHeartSplash(innerWidth * (x / 100), innerHeight * 0.65)
    sparkle(innerWidth * (x / 100), innerHeight * 0.65)

    // Launch real rockets from the bottom edge that streak up and crack into a glowing HEART
    window.setTimeout(() => {
      firework(innerWidth * (x / 100), innerHeight * 0.22)
    }, 380)
    window.setTimeout(() => {
      heartFirework(innerWidth * 0.5, innerHeight * 0.26)
    }, 1150)
    window.setTimeout(() => {
      firework(innerWidth * (0.2 + Math.random() * 0.6), innerHeight * 0.2)
    }, 1900)

    window.setTimeout(() => {
      setLanterns(prev => prev.filter(l => l.id !== id))
    }, 9000)
  }

  return (
    <motion.section
      id="finale"
      ref={ref}
      onViewportEnter={() => {
        window.setTimeout(
          () => firework(innerWidth * 0.28, innerHeight * 0.24),
          200
        )
        window.setTimeout(
          () => firework(innerWidth * 0.72, innerHeight * 0.3),
          850
        )
      }}
      viewport={{ once: true, amount: 0.45 }}
      className="relative min-h-[100svh] w-full overflow-hidden flex flex-col items-center justify-center text-center px-6 py-28 bg-[#07060a]"
    >
      {/* Parallax sky-lantern backdrop */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="absolute inset-0 will-change-transform"
        aria-hidden
      >
        <img
          src="./assets/sky-lanterns.jpg"
          alt=""
          className="w-full h-full object-cover object-center opacity-55"
        />
        <div className="finale-scrim" />
      </motion.div>

      {/* Released glowing silk wish lanterns drifting skyward */}
      <AnimatePresence>
        {lanterns.map(l => (
          <WishLantern key={l.id} lantern={l} />
        ))}
      </AnimatePresence>

      {/* Closing content */}
      <div className="relative z-10 max-w-lg w-full space-y-6">
        <p className="meta-label">A Wish for {year}</p>
        <h2 className="font-serif italic text-[clamp(2.8rem,11vw,6.2rem)] leading-[0.95] text-[#f6f1ea]">
          Make a Wish
        </h2>
        <p className="text-sm font-light text-[#f6f1ea]/78 max-w-sm mx-auto leading-relaxed">
          Write one hope for {year} and let it rise softly into the sky.
        </p>

        <form onSubmit={release} className="flex flex-col sm:flex-row gap-3 pt-2">
          <input
            type="text"
            maxLength={44}
            value={wishText}
            onChange={e => setWishText(e.target.value)}
            placeholder="Write a quiet wish..."
            aria-label="Your wish for the new year"
            className="flex-1 bg-[#0b0910]/72 border border-[#e8cfa0]/28 focus:border-[#e8cfa0]/75 outline-none rounded-full px-6 py-3.5 text-sm text-[#f6f1ea] placeholder:text-[#f6f1ea]/38 backdrop-blur-md transition-colors"
          />
          <button
            type="submit"
            className="minimal-btn-gold rounded-full px-7 py-3.5 text-[0.72rem] whitespace-nowrap"
          >
            Release Lantern
          </button>
        </form>

        <button
          type="button"
          onClick={celebrate}
          className="text-xs font-serif italic tracking-wide text-[#e8cfa0]/75 hover:text-[#e8cfa0] transition-colors pt-1"
        >
          Light the sky again ♡
        </button>

        <div className="pt-12 space-y-2 border-t border-[#e8cfa0]/15 mt-10">
          <motion.p
            animate={{ scale: [1, 1.09, 1, 1.05, 1] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="text-[clamp(3.6rem,15vw,6.2rem)] leading-none text-[#e8a0b2] drop-shadow-[0_0_28px_rgba(232,140,165,0.55)] select-none"
            aria-label="Heart"
          >
            ♥
          </motion.p>
          <p className="font-cursive text-[1.7rem] text-[#f6f1ea]/75">
            Always wishing you light, {name} ♡
          </p>
        </div>
      </div>
    </motion.section>
  )
}
