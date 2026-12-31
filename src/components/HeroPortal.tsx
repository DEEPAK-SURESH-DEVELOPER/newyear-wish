import { useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { name, secretHeroNote, year } from '../config/content'
import { sparkle } from '../utils/fx'

export default function HeroPortal() {
  const stageRef = useRef<HTMLElement>(null)
  const [foundSecret, setFoundSecret] = useState(false)

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  })

  const outerScale = useTransform(scrollYProgress, [0, 0.72, 1], [1, 1.48, 1.75])
  const outerY = useTransform(scrollYProgress, [0, 1], ['0%', '-6%'])
  const outerOpacity = useTransform(scrollYProgress, [0.45, 0.92], [1, 0.25])

  const innerClip = useTransform(
    scrollYProgress,
    [0.08, 0.85],
    ['circle(0% at 50% 50%)', 'circle(95% at 50% 50%)']
  )
  const innerScale = useTransform(scrollYProgress, [0.08, 1], [1.35, 1.02])

  const titleY = useTransform(scrollYProgress, [0, 0.45], [0, -90])
  const titleOpacity = useTransform(scrollYProgress, [0, 0.36], [1, 0])

  const revealOpacity = useTransform(scrollYProgress, [0.5, 0.74, 0.96], [0, 1, 0.9])
  const revealY = useTransform(scrollYProgress, [0.48, 0.82], [44, 0])

  const cueOpacity = useTransform(scrollYProgress, [0, 0.14], [1, 0])

  return (
    <section id="hero" ref={stageRef} className="relative h-[210svh] w-full bg-[#07060a]">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center">
        {/* Outer photorealistic crimson velvet rose */}
        <motion.div
          style={{ scale: outerScale, y: outerY, opacity: outerOpacity }}
          className="absolute inset-0 flex items-center justify-center will-change-transform"
        >
          <img
            src="./assets/hero-rose.jpg"
            alt="Deep crimson velvet rose with dewdrops and champagne-gold rim lighting"
            className="w-full h-full object-cover object-center"
            loading="eager"
          />
          <div className="hero-vignette" aria-hidden />
        </motion.div>

        {/* Inner rose heart revealed from the center on scroll */}
        <motion.div
          style={{ clipPath: innerClip }}
          className="absolute inset-0 will-change-[clip-path]"
        >
          <motion.img
            src="./assets/rose-inner.jpg"
            alt="Inside the glowing spiral heart of a red velvet rose"
            style={{ scale: innerScale }}
            className="w-full h-full object-cover object-center will-change-transform"
            loading="eager"
          />
          <div className="hero-inner-scrim" aria-hidden />
        </motion.div>

        {/* Opening Title Plane */}
        <motion.div
          style={{ y: titleY, opacity: titleOpacity }}
          className="relative z-10 text-center px-6 max-w-2xl pointer-events-none select-none"
        >
          <p className="meta-label mb-3">A New Beginning · {year}</p>
          <h1 className="display-title leading-[0.95]">
            <span className="block italic text-[#f6f1ea]">For {name}</span>
          </h1>
          <p className="text-[0.85rem] sm:text-sm text-[#e8cfa0]/85 tracking-wide font-light mt-5 max-w-xs sm:max-w-md mx-auto">
            Scroll slowly to step inside the bloom.
          </p>
        </motion.div>

        {/* Mid-Zoom Poetic Reveal */}
        <motion.div
          style={{ opacity: revealOpacity, y: revealY }}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center text-center px-6 pointer-events-none select-none"
        >
          <p className="meta-label text-[#f6f1ea]/80 mb-4">Quietly</p>
          <h2 className="font-serif italic text-[clamp(2.4rem,8.5vw,5.4rem)] leading-[1.04] text-[#f6f1ea] max-w-2xl drop-shadow-[0_6px_30px_rgba(0,0,0,0.65)]">
            Every quiet beginning holds a hidden light.
          </h2>
        </motion.div>

        {/* Subtle hidden romantic Easter egg — faint heart tucked near the bottom corner */}
        <button
          type="button"
          onClick={e => {
            const r = e.currentTarget.getBoundingClientRect()
            setFoundSecret(prev => !prev)
            sparkle(r.left + r.width / 2, r.top)
          }}
          aria-label="A tiny hidden heart"
          className="absolute bottom-20 right-6 z-20 text-[#e8cfa0]/22 hover:text-[#e8cfa0]/80 text-sm transition-all duration-700 hover:scale-125"
        >
          ♡
        </button>

        <AnimatePresence>
          {foundSecret && (
            <motion.p
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.6 }}
              className="absolute bottom-28 right-6 left-6 sm:left-auto sm:max-w-xs z-20 text-center sm:text-right font-cursive text-xl sm:text-2xl text-[#f6f1ea]/92 drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)] pointer-events-none"
            >
              {secretHeroNote}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Minimal Scroll Cue */}
        <motion.div
          style={{ opacity: cueOpacity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 pointer-events-none"
        >
          <span className="meta-label text-[0.65rem] opacity-75">Scroll</span>
          <motion.span
            animate={{ y: [0, 7, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="w-px h-8 bg-gradient-to-b from-[#e8cfa0] to-transparent rounded-full"
          />
        </motion.div>
      </div>
    </section>
  )
}
