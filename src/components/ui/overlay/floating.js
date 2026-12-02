// Shared placement for floating panels (Popover, Tooltip).

const EDGE = 8
const OPPOSITE = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }

const clamp = (value, min, max) => Math.max(min, Math.min(value, max))

// Portalled into the enclosing dialog (so it stays inside its focus trap) or <body>,
// so a parent with overflow hidden/auto can never clip it.
export const floatingContainer = (anchor) => anchor?.closest('[role="dialog"]') ?? document.body

/**
 * Where `panel` goes next to `anchor`: on `side`, flipped to the opposite side when there
 * isn't room there and the other side has more, and kept inside the viewport.
 * Returns absolute coordinates within the panel's offsetParent plus the side used.
 */
export function placeFloating(anchor, panel, { side = 'bottom', align = 'start', gap = 4 } = {}) {
  const a = anchor.getBoundingClientRect()
  const h = panel.offsetHeight
  const w = panel.offsetWidth
  const vw = window.innerWidth
  const vh = window.innerHeight
  const room = { top: a.top, bottom: vh - a.bottom, left: a.left, right: vw - a.right }
  const vertical = side === 'top' || side === 'bottom'
  const need = (vertical ? h : w) + gap + EDGE
  const placed = room[side] < need && room[OPPOSITE[side]] > room[side] ? OPPOSITE[side] : side

  let top
  let left
  if (placed === 'top' || placed === 'bottom') {
    top = placed === 'top' ? a.top - h - gap : a.bottom + gap
    const want = align === 'end' ? a.right - w : align === 'center' ? a.left + (a.width - w) / 2 : a.left
    left = clamp(want, EDGE, vw - w - EDGE)
  } else {
    left = placed === 'left' ? a.left - w - gap : a.right + gap
    const want = align === 'end' ? a.bottom - h : align === 'center' ? a.top + (a.height - h) / 2 : a.top
    top = clamp(want, EDGE, vh - h - EDGE)
  }

  const parent = panel.offsetParent ?? document.body
  const p = parent.getBoundingClientRect()
  const scrolls = parent !== document.body
  return {
    top: top - p.top - parent.clientTop + (scrolls ? parent.scrollTop : 0),
    left: left - p.left - parent.clientLeft + (scrolls ? parent.scrollLeft : 0),
    placement: placed,
  }
}
