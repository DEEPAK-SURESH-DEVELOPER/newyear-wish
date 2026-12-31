export const sparkle = (x = innerWidth / 2, y = innerHeight / 2) =>
  dispatchEvent(new CustomEvent('sparkle', { detail: { x, y } }))

export const firework = (
  x = innerWidth * (0.2 + Math.random() * 0.6),
  y = innerHeight * (0.16 + Math.random() * 0.28),
  text?: string
) => dispatchEvent(new CustomEvent('firework', { detail: { x, y, text } }))
