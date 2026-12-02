import { Children, cloneElement, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import clsx from 'clsx'
import { floatingContainer, placeFloating } from '@/components/ui/overlay/floating'

// Only one tooltip shows at a time.
let hideCurrent = null

const setRef = (ref, node) => {
  if (typeof ref === 'function') ref(node)
  else if (ref) ref.current = node
}

// Keeps the anchor element in state and still passes it to the child's own ref.
function useAnchor(childRef) {
  const [anchor, setAnchor] = useState(null)
  const ref = useCallback(
    (node) => {
      setAnchor(node)
      setRef(childRef, node)
    },
    [childRef],
  )
  return [anchor, ref]
}

/**
 * Short label for its single child (usually an icon-only button), shown after `delay` ms
 * on hover or keyboard focus and hidden on leave, blur, press or Escape. While shown, the
 * child points at it with aria-describedby. Renders just the child when `content` is empty
 * or `disabled` is set.
 */
export default function Tooltip({ content, side = 'top', align = 'center', delay = 300, disabled = false, children }) {
  const id = useId()
  const child = Children.only(children)
  const [anchor, ref] = useAnchor(children?.props?.ref)
  const panelRef = useRef(null)
  const [wanted, setWanted] = useState(false)
  const [container, setContainer] = useState(null)
  const [pos, setPos] = useState(null)
  const active = Boolean(content) && !disabled
  const open = active && container !== null

  const hide = useCallback(() => {
    setWanted(false)
    setContainer(null)
    setPos(null)
  }, [])

  const show = () => setWanted(true)

  // Appears `delay` ms after hover or focus starts; leaving first cancels it.
  useEffect(() => {
    if (!wanted || container || !anchor) return
    const id = setTimeout(() => {
      if (hideCurrent && hideCurrent !== hide) hideCurrent()
      hideCurrent = hide
      setContainer(floatingContainer(anchor))
    }, delay)
    return () => clearTimeout(id)
  }, [wanted, container, anchor, delay, hide])

  const place = useCallback(() => {
    if (anchor && panelRef.current) setPos(placeFloating(anchor, panelRef.current, { side, align, gap: 6 }))
  }, [anchor, side, align])

  useLayoutEffect(() => {
    if (open) place()
  }, [open, place, content])

  // Follows the anchor when something scrolls or the window resizes; Escape hides it.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') hide()
    }
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      if (hideCurrent === hide) hideCurrent = null
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [open, hide, place])

  if (!active) return child

  const p = child.props
  const trigger = cloneElement(child, {
    ref,
    'aria-describedby': clsx(p['aria-describedby'], open && id) || undefined,
    onPointerEnter: (e) => {
      p.onPointerEnter?.(e)
      if (e.pointerType !== 'touch') show()
    },
    onPointerLeave: (e) => {
      p.onPointerLeave?.(e)
      hide()
    },
    onPointerDown: (e) => {
      p.onPointerDown?.(e)
      hide()
    },
    // Keyboard focus only, so a mouse click doesn't leave a tooltip behind.
    onFocus: (e) => {
      p.onFocus?.(e)
      if (e.currentTarget.matches?.(':focus-visible')) show()
    },
    onBlur: (e) => {
      p.onBlur?.(e)
      hide()
    },
  })

  return (
    <>
      {trigger}
      {open &&
        createPortal(
          <div
            ref={panelRef}
            id={id}
            role="tooltip"
            data-placement={pos?.placement}
            style={{ position: 'absolute', top: pos?.top ?? 0, left: pos?.left ?? 0, opacity: pos ? 1 : 0 }}
            className="pointer-events-none z-[80] max-w-64 rounded-md bg-ink px-2 py-1 text-xs font-medium text-white shadow-md transition-opacity duration-(--duration-fast)"
          >
            {content}
          </div>,
          container,
        )}
    </>
  )
}
