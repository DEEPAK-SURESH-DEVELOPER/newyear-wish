import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { chapters, type ParallaxChapter } from '../config/content'

function ChapterStage({ chapter }: { chapter: ParallaxChapter }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })

  const clipShutter = useTransform(
    scrollYProgress,
    [0.1, 0.5],
    ['inset(22% 16% 22% 16% round 32px)', 'inset(0% 0% 0% 0% round 0px)']
  )
  const clipSplit = useTransform(
    scrollYProgress,
    [0.1, 0.52],
    ['inset(0% 30% 0% 30% round 30px)', 'inset(0% 0% 0% 0% round 0px)']
  )
  const clipIris = useTransform(
    scrollYProgress,
    [0.08, 0.54],
    ['circle(14% at 50% 50%)', 'circle(92% at 50% 50%)']
  )

  const clipPath =
    chapter.reveal === 'shutter'
      ? clipShutter
      : chapter.reveal === 'split'
      ? clipSplit
      : clipIris

  const imgScale = useTransform(scrollYProgress, [0.05, 0.55, 0.95], [1.3, 1.05, 1.15])
  const imgY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])

  const textY = useTransform(scrollYProgress, [0.22, 0.55, 0.85], [56, 0, -48])
  const textOpacity = useTransform(scrollYProgress, [0.2, 0.38, 0.72, 0.88], [0, 1, 1, 0])

  return (
    <div id={chapter.id} ref={ref} className="relative h-[165svh] w-full bg-[#07060a]">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center">
        <motion.div
          style={{ clipPath }}
          className="absolute inset-0 will-change-[clip-path]"
        >
          <motion.img
            src={chapter.image}
            alt={chapter.alt}
            style={{ scale: imgScale, y: imgY }}
            className="w-full h-full object-cover object-center will-change-transform"
          />
          <div className="chapter-scrim" aria-hidden />
        </motion.div>

        {/* Soft rounded hairline inner frame */}
        <div className="absolute inset-5 sm:inset-10 rounded-[2rem] border border-[#e8cfa0]/14 pointer-events-none" aria-hidden />

        <motion.div
          style={{ y: textY, opacity: textOpacity }}
          className="relative z-10 w-full max-w-xl px-7 sm:px-10 text-center"
        >
          <p className="meta-label mb-3">{chapter.kicker}</p>
          <h2 className="font-serif italic text-[clamp(2.35rem,8.5vw,5rem)] leading-[1.02] text-[#f6f1ea] drop-shadow-[0_6px_32px_rgba(0,0,0,0.75)]">
            {chapter.title}
          </h2>
          <p className="text-[0.92rem] sm:text-base font-light leading-relaxed text-[#f6f1ea]/84 mt-5 max-w-md mx-auto">
            {chapter.subtitle}
          </p>
        </motion.div>
      </div>
    </div>
  )
}

export default function ParallaxChapters() {
  return (
    <section aria-label="Visual chapters" className="relative w-full">
      {chapters.map(ch => (
        <ChapterStage key={ch.id} chapter={ch} />
      ))}
    </section>
  )
}
