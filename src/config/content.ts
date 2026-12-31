export const name = 'Fida'
export const year = '2027'

export const letter = `My dearest ${name},  ♡

As another year quietly turns its page, I wanted to leave a small note just for you — away from the rush and noise of everything else.

May this new year arrive softly. May it bring you peaceful mornings, warm laughter, gentle days, and every quiet joy your heart has been waiting for.  ♡

Leave behind anything that felt heavy. Carry forward only what made you smile, what made you stronger, and what felt truly kind.

Please never forget how rare and precious you are. Keep smiling the way you do, keep believing in your light, and never stop becoming the wonderful person you already are.

You deserve soft days, genuine happiness, and all the love this world can gently offer.  ♡

Happy New Year, ${name}.

Always yours in quiet warmth,
With love  ♡`

export const secretLetterPS = 'P.S. You always notice the little things... maybe that is why you are so easy to care for.  ♡'
export const secretHeroNote = 'You found the quietest heart in the whole sky.  ♡'

export const wishes: { title: string; text: string }[] = [
  { title: 'Quiet Happiness', text: 'The kind that arrives on an ordinary morning and softly stays.' },
  { title: 'Gentle Peace', text: 'Unrushed days, calm thoughts, and a heart that feels light.' },
  { title: 'Earned Success', text: 'Every silent effort of yours meeting the reward it deserves.' },
  { title: 'Warm Memories', text: 'Stories so sweet you will smile returning to them for years.' },
  { title: 'Endless Laughter', text: 'More small, unexpected reasons to smile than you can count.' },
  { title: 'New Horizons', text: 'Places, chapters, and beauty you have not discovered yet.' },
  { title: 'Whispered Dreams', text: 'Especially the quiet ones you only keep inside your heart.' },
]

export interface ParallaxChapter {
  id: string
  kicker: string
  title: string
  subtitle: string
  image: string
  alt: string
  reveal: 'shutter' | 'split' | 'iris'
}

export const chapters: ParallaxChapter[] = [
  {
    id: 'chapter-moon',
    kicker: 'Stillness',
    title: 'Under the Same Sky',
    subtitle: 'Some nights feel like poetry — calm air, soft moonlight, and thoughts drifting gently toward the ones who matter most.',
    image: './assets/moon-horizon.jpg',
    alt: 'Luminous champagne-gold full moon over misty mountains and dark water',
    reveal: 'shutter',
  },
  {
    id: 'chapter-lanterns',
    kicker: 'Hope',
    title: 'A Thousand Quiet Wishes',
    subtitle: 'If every good wish I hold for your year became a lantern, the whole midnight sky would glow golden.',
    image: './assets/sky-lanterns.jpg',
    alt: 'Golden glowing sky lanterns floating above a dark mirror lake at night',
    reveal: 'split',
  },
  {
    id: 'chapter-petals',
    kicker: 'Grace',
    title: 'Soft Days Ahead',
    subtitle: 'May every new season unfold like velvet petals catching warm light — slow, effortless, and unforgettable.',
    image: './assets/gold-petals.jpg',
    alt: 'Deep crimson rose petals floating through golden beams of light',
    reveal: 'iris',
  },
]

export interface GalleryPlate {
  id: string
  label: string
  title: string
  mood: string
  caption: string
  image: string
  alt: string
}

export const galleryPlates: GalleryPlate[] = [
  {
    id: 'plate-rose',
    label: 'Velvet',
    title: 'The Midnight Rose',
    mood: 'Dew & golden rim',
    caption: 'A single bloom held in quiet shadow — timeless, delicate, and unmistakable.',
    image: './assets/hero-rose.jpg',
    alt: 'Macro studio photograph of a crimson velvet rose with dewdrops and gold rim light',
  },
  {
    id: 'plate-heart',
    label: 'Warmth',
    title: 'Within the Bloom',
    mood: 'Deep inside the petals',
    caption: 'Look closely enough and the softest light is always waiting inside the folds.',
    image: './assets/rose-inner.jpg',
    alt: 'Intimate macro photograph inside the spiral heart of a deep red rose',
  },
  {
    id: 'plate-moon',
    label: 'Serenity',
    title: 'Champagne Horizon',
    mood: 'Moonlight & ripples',
    caption: 'Misty peaks and still water keeping watch over a brand new beginning.',
    image: './assets/moon-horizon.jpg',
    alt: 'Full golden moon above misty mountain silhouettes and shimmering water',
  },
  {
    id: 'plate-lanterns',
    label: 'Wishes',
    title: 'Drifting Light',
    mood: 'Warm glow over water',
    caption: 'Every lantern carries a quiet promise into the year ahead.',
    image: './assets/sky-lanterns.jpg',
    alt: 'Warm sky lanterns drifting over a calm lake beneath a starry sky',
  },
  {
    id: 'plate-petals',
    label: 'Grace',
    title: 'Suspended Time',
    mood: 'Petals in warm light',
    caption: 'Moments caught mid-air between the year we leave and the one we welcome.',
    image: './assets/gold-petals.jpg',
    alt: 'Crimson rose petals suspended in diagonal golden light beams',
  },
]
