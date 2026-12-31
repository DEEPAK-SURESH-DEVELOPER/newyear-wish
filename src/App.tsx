import { lazy, Suspense, useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react'
import HeroPortal from './components/HeroPortal'
import ParallaxChapters from './components/ParallaxChapters'
import Gallery from './components/Gallery'
import { Finale, Letter, Wishes } from './components/Sections'
import { useSound } from './hooks/useSound'
import { name, year } from './config/content'
import { firework, heartFirework } from './utils/fx'

const Scene3D = lazy(() => import('./components/Scene3D'))

const chapterOrder = [
  { id: 'hero', label: 'The Bloom' },
  { id: 'chapter-moon', label: 'Stillness' },
  { id: 'chapter-lanterns', label: 'Hope' },
  { id: 'chapter-petals', label: 'Grace' },
  { id: 'gallery', label: 'Keepsakes' },
  { id: 'letter', label: 'Your Letter' },
  { id: 'wishes', label: 'Wishes' },
  { id: 'finale', label: 'Make a Wish' },
]

function FloatingHud({ sound }: { sound: ReturnType<typeof useSound> }) {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 })
  const [active, setActive] = useState('The Bloom')

  useEffect(() => {
    const els = chapterOrder
      .map(c => ({ el: document.getElementById(c.id), label: c.label }))
      .filter((x): x is { el: HTMLElement; label: string } => Boolean(x.el))
    if (!els.length) return

    const obs = new IntersectionObserver(
      entries => {
        const hit = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (hit) {
          const found = els.find(x => x.el === hit.target)
          if (found) setActive(found.label)
        }
      },
      { threshold: [0.25, 0.5] }
    )
    els.forEach(x => obs.observe(x.el))
    return () => obs.disconnect()
  }, [])

  return (
    <>
      <motion.div className="top-progress" style={{ scaleX }} aria-hidden />
      <div className="floating-hud" role="region" aria-label="Chapter and music controls">
        <span className="font-serif italic text-[0.95rem] text-[#e8cfa0]/92 whitespace-nowrap">
          {active}
        </span>
        <span className="w-px h-3.5 bg-[#e8cfa0]/25 rounded-full" aria-hidden />
        <button
          type="button"
          onClick={() => {
            if (!sound.started) sound.start()
            else sound.setMuted(!sound.muted)
          }}
          className="flex items-center gap-2 text-[0.72rem] font-serif italic tracking-wide text-[#f6f1ea]/85 hover:text-[#e8cfa0] transition-colors"
          aria-label={sound.muted ? 'Play music' : 'Mute music'}
        >
          <span className={`eq ${sound.muted || !sound.started ? 'is-muted' : ''}`} aria-hidden>
            <i />
            <i />
            <i />
          </span>
          {!sound.started ? 'Music' : sound.muted ? 'Paused' : 'Playing'}
        </button>
      </div>
    </>
  )
}

export default function App() {
  const [entered, setEntered] = useState(false)
  const sound = useSound()

  useEffect(() => {
    const onLaunch = () => sound.whoosh()
    const onBoom = () => sound.boom()
    addEventListener('firework-launch', onLaunch)
    addEventListener('firework-boom', onBoom)
    return () => {
      removeEventListener('firework-launch', onLaunch)
      removeEventListener('firework-boom', onBoom)
    }
  }, [sound.whoosh, sound.boom])

  const begin = () => {
    sound.start()
    setEntered(true)
    window.scrollTo({ top: 0 })
    // Real rockets rising from the bottom into the sky — ending in a glowing heart bloom
    window.setTimeout(() => firework(innerWidth * 0.24, innerHeight * 0.26), 420)
    window.setTimeout(() => firework(innerWidth * 0.76, innerHeight * 0.24), 950)
    window.setTimeout(() => heartFirework(innerWidth * 0.5, innerHeight * 0.27), 1750)
  }

  return (
    <div className="min-h-[100svh] bg-[#07060a] text-[#f6f1ea]">
      <div className="film-grain" aria-hidden />

      <Suspense fallback={null}>
        <Scene3D />
      </Suspense>

      <AnimatePresence mode="wait">
        {!entered ? (
          <motion.main
            key="curtain"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="relative min-h-[100svh] w-full flex flex-col items-center justify-center overflow-hidden px-6 text-center"
          >
            <motion.div
              initial={{ clipPath: 'circle(0% at 50% 50%)', scale: 1.18 }}
              animate={{ clipPath: 'circle(55% at 50% 50%)', scale: 1 }}
              transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 pointer-events-none"
              aria-hidden
            >
              <img
                src="./assets/hero-rose.jpg"
                alt=""
                className="w-full h-full object-cover object-center opacity-50"
              />
              <div className="curtain-vignette" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex flex-col items-center gap-6"
            >
              <p className="meta-label">Made with warmth · {year}</p>
              <h1 className="font-serif italic text-[clamp(3.6rem,16vw,8.2rem)] leading-[0.9] text-[#f6f1ea] drop-shadow-[0_10px_40px_rgba(0,0,0,0.85)]">
                For {name}
              </h1>
              <button
                type="button"
                onClick={begin}
                className="minimal-btn-gold rounded-full mt-4 px-10 py-3.5 text-[0.78rem]"
              >
                Open Your Gift ♡
              </button>
            </motion.div>
          </motion.main>
        ) : (
          <motion.main
            key="film"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.1 }}
            className="relative z-10"
          >
            <FloatingHud sound={sound} />
            <HeroPortal />
            <ParallaxChapters />
            <Gallery chime={sound.chime} />
            <Letter chime={sound.chime} />
            <Wishes />
            <Finale chime={sound.chime} />
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  )
}
