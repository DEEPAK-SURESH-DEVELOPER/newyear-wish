import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { galleryPlates, type GalleryPlate } from '../config/content'
import { sparkle } from '../utils/fx'

export default function Gallery({ chime }: { chime: () => void }) {
  const [selected, setSelected] = useState<GalleryPlate | null>(null)
  const activeIdx = selected ? galleryPlates.findIndex(p => p.id === selected.id) : -1

  const step = (dir: 1 | -1) => {
    if (activeIdx === -1) return
    setSelected(galleryPlates[(activeIdx + dir + galleryPlates.length) % galleryPlates.length])
    chime()
  }

  useEffect(() => {
    if (!selected) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null)
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [selected, activeIdx])

  const openPlate = (plate: GalleryPlate) => {
    setSelected(plate)
    chime()
  }

  return (
    <section id="gallery" className="relative py-24 sm:py-32 px-0 bg-[#07060a] overflow-hidden">
      <div className="max-w-5xl mx-auto px-6 sm:px-10 mb-10 sm:mb-14 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="meta-label mb-2">Keepsakes</p>
          <h2 className="font-serif italic text-[clamp(2.2rem,7vw,4.2rem)] leading-none text-[#f6f1ea]">
            Frames of Quiet Light
          </h2>
        </div>
        <p className="text-xs text-[#f6f1ea]/55 max-w-[240px] leading-relaxed">
          Swipe or tap any frame to see it closer.
        </p>
      </div>

      {/* Smooth rounded touch-swipe filmstrip */}
      <div className="gallery-rail px-6 sm:px-10">
        {galleryPlates.map((plate, i) => (
          <motion.button
            key={plate.id}
            type="button"
            layoutId={`plate-${plate.id}`}
            onClick={() => openPlate(plate)}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="gallery-plate group text-left shrink-0 snap-center"
            aria-label={`Open ${plate.title}`}
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] bg-[#100e16] border border-[#e8cfa0]/14">
              <img
                src={plate.image}
                alt={plate.alt}
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                loading="lazy"
              />
              <div className="plate-vignette" aria-hidden />
              <span className="absolute top-4 left-4 text-[0.68rem] tracking-[0.16em] text-[#e8cfa0] uppercase font-serif italic px-3 py-1 rounded-full bg-black/35 backdrop-blur-md">
                {plate.label}
              </span>
            </div>
            <div className="pt-4 pb-1 flex items-baseline justify-between gap-2 px-1">
              <h3 className="font-serif italic text-[1.45rem] text-[#f6f1ea]">{plate.title}</h3>
              <span className="text-[#e8cfa0]/65 text-xs">♡</span>
            </div>
            <p className="text-[0.72rem] tracking-wide text-[#e8cfa0]/62 px-1 mt-0.5">
              {plate.mood}
            </p>
          </motion.button>
        ))}
      </div>

      {/* Smooth rounded Lightbox */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key="lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#050408]/90 backdrop-blur-xl"
          >
            <motion.div
              layoutId={`plate-${selected.id}`}
              onClick={e => e.stopPropagation()}
              className="relative w-full max-w-2xl rounded-[2rem] bg-[#0e0b14] border border-[#e8cfa0]/22 overflow-hidden shadow-[0_32px_100px_rgba(0,0,0,0.8)]"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close viewer"
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/55 border border-white/15 text-[#f6f1ea] flex items-center justify-center backdrop-blur-md hover:border-[#e8cfa0]/50 transition-colors"
              >
                ✕
              </button>

              <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden bg-black">
                <img
                  src={selected.image}
                  alt={selected.alt}
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="p-6 sm:p-8 space-y-4">
                <div>
                  <p className="meta-label mb-1">{selected.label} · {selected.mood}</p>
                  <h3 className="font-serif italic text-[clamp(1.8rem,5vw,2.6rem)] text-[#f6f1ea] leading-none">
                    {selected.title}
                  </h3>
                </div>

                <p className="text-sm font-light leading-relaxed text-[#f6f1ea]/80">
                  {selected.caption}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#e8cfa0]/15">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      className="minimal-btn rounded-full px-5 py-2 text-[0.7rem]"
                    >
                      ← Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      className="minimal-btn rounded-full px-5 py-2 text-[0.7rem]"
                    >
                      Next →
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={e => {
                      const r = e.currentTarget.getBoundingClientRect()
                      chime()
                      sparkle(r.left + r.width / 2, r.top)
                    }}
                    className="minimal-btn-gold rounded-full px-5 py-2 text-[0.7rem]"
                  >
                    Sparkle ♡
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
