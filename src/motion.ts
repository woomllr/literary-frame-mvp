import { useEffect, useLayoutEffect, useRef, type HTMLAttributes } from 'react'
import { flushSync } from 'react-dom'

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
const easeOut = 'cubic-bezier(.2,.8,.2,1)'
const clamp = (x: number, limit = 1) => Math.max(-limit, Math.min(limit, x))

const surfaces = [
  '.pick', '.issue', '.shelf-art', '.detail-art', '.theme-card', '.link-card',
  '.lab-material-card', '.quote-card', '.project-card', '.lab-console', '.lab-selection',
].join(',')

// One set of listeners for the whole workspace, including controls in dialogs.
// No pointer capture on buttons: a touch that turns into a scroll must cancel.
export function useFeedback() {
  useEffect(() => {
    let press: HTMLElement | null = null
    let started = 0
    let timer = 0
    let frame = 0
    let surface: HTMLElement | null = null

    const clearPress = () => {
      clearTimeout(timer)
      press?.removeAttribute('data-down')
      press = null
    }
    const down = (e: PointerEvent | KeyboardEvent) => {
      if ('key' in e ? (e.repeat || !['Enter', ' '].includes(e.key)) : (!e.isPrimary || e.button !== 0)) return
      clearPress()
      if (!(e.target instanceof Element)) return
      press = e.target.closest('button:enabled, a[href], .lab-material-meta label')
      if (!press) return
      started = performance.now()
      press.setAttribute('data-down', '')
    }
    const up = () => {
      if (!press) return
      // Let a quick tap register visually without delaying its action.
      timer = window.setTimeout(clearPress, Math.max(0, 80 - (performance.now() - started)))
    }
    const resetLight = () => {
      cancelAnimationFrame(frame)
      surface?.removeAttribute('data-lit')
      surface = null
    }
    const move = (event: PointerEvent) => {
      if (press && !(event.target instanceof Node && press.contains(event.target))) clearPress()
      if (!fine.matches || reduced.matches || event.pointerType !== 'mouse') return
      const next = event.target instanceof Element ? event.target.closest<HTMLElement>(surfaces) : null
      if (next !== surface) resetLight()
      surface = next
      if (!next) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const {left, top, width, height} = next.getBoundingClientRect()
        const x = clamp((event.clientX - left) / width * 2 - 1)
        const y = clamp((event.clientY - top) / height * 2 - 1)
        next.style.setProperty('--pointer-x', String(x))
        next.style.setProperty('--pointer-y', String(y))
        next.setAttribute('data-lit', '')
      })
    }
    const reset = () => { clearPress(); resetLight() }
    const events = new AbortController()
    const options = {signal: events.signal, passive: true, capture: true}
    window.addEventListener('pointerdown', down, options)
    window.addEventListener('pointerup', up, options)
    window.addEventListener('pointercancel', reset, options)
    window.addEventListener('pointermove', move, options)
    document.documentElement.addEventListener('pointerleave', reset, {signal: events.signal})
    window.addEventListener('keydown', down, options)
    window.addEventListener('keyup', up, options)
    window.addEventListener('blur', reset, {signal: events.signal})
    window.addEventListener('scroll', resetLight, options)
    reduced.addEventListener('change', reset, {signal: events.signal})
    return () => { events.abort(); reset() }
  }, [])
}

// Update only the visible cover and the reading line. Keep native scrolling.
export function useScrollMotion(route: string) {
  useLayoutEffect(() => {
    const header = document.querySelector<HTMLElement>('.masthead')!
    const cover = document.querySelector<HTMLElement>('.issue')
    const bar = header.querySelector<HTMLElement>('.reading-progress')!
    let frame = 0
    let height = 0
    let range = 1
    const draw = () => {
      frame = 0
      const top = Math.max(0, window.scrollY)
      bar.style.transform = 'scaleX(' + Math.min(top / range, 1) + ')'
      if (cover) {
        const travel = String(reduced.matches ? 0 : Math.min(top / height, 1))
        if (cover.style.getPropertyValue('--travel') !== travel) cover.style.setProperty('--travel', travel)
      }
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(draw) }
    const measure = () => {
      cancelAnimationFrame(frame)
      height = cover?.offsetHeight || 1
      range = Math.max(1, document.documentElement.scrollHeight - innerHeight)
      draw()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    if (cover) observer.observe(cover)
    measure()
    window.addEventListener('scroll', onScroll, {passive: true})
    window.addEventListener('resize', measure)
    reduced.addEventListener('change', draw)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', onScroll)
      reduced.removeEventListener('change', draw)
    }
  }, [route])
}

// Animate new content once. Unobserved items always remain readable.
const sections = [
  '.picks-heading', '.pick', '.journal-rest .section-head', '.theme-card', '.stat',
  '.page-head', '.work-card', '.detail-art', '.detail-copy', '.detail-section .section-head',
  '.quote-card', '.link-card', '.project-card', '.connection-row', '.scene-row',
  '.lab-console', '.lab-board-head', '.lab-material-card', '.lab-selection',
  '.desk-toolbar', '.desk-heading', '.desk-progress', '.desk-tabs',
].join(',')

export function useReveals(route: string, query: string, data: object) {
  useLayoutEffect(() => {
    if (reduced.matches || !window.IntersectionObserver) return
    const pending = new Set<HTMLElement>()
    const observer = new IntersectionObserver(entries => {
      let order = 0
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const node = entry.target as HTMLElement
        observer.unobserve(node)
        pending.delete(node)
        node.removeAttribute('data-waiting')
        node.dataset.revealed = ''
        if (reduced.matches || document.documentElement.hasAttribute('data-zooming')) continue
        node.animate([
          {opacity: 0, translate: '0 20px'},
          {opacity: 1, translate: '0 0'},
        ], {duration: 520, delay: Math.min(order++, 3) * 52, easing: easeOut, fill: 'backwards'})
      }
    })
    document.querySelectorAll<HTMLElement>(sections).forEach(node => {
      if (node.hasAttribute('data-revealed')) return
      if (!document.documentElement.hasAttribute('data-zooming')) node.dataset.waiting = ''
      pending.add(node)
      observer.observe(node)
    })
    return () => {
      observer.disconnect()
      pending.forEach(node => node.removeAttribute('data-waiting'))
    }
  }, [route, query, data])
}

// Match the same poster in the collection and the detail spread. Never hold
// navigation hostage to browser support, animation timing or image loading.
export function zoomWork(from: HTMLElement | null, to: () => HTMLElement | null, update: () => void, after?: () => void) {
  const commit = () => { flushSync(update); after?.() }
  const root = document.documentElement
  if (!from || reduced.matches || !document.startViewTransition || root.hasAttribute('data-zooming')) {
    commit()
    return
  }
  const bounds = from.getBoundingClientRect()
  if (bounds.bottom <= 0 || bounds.top >= innerHeight) { commit(); return }
  root.setAttribute('data-zooming', '')
  from.style.viewTransitionName = 'poster'
  let target: HTMLElement | null = null
  const transition = document.startViewTransition(() => {
    from.style.viewTransitionName = ''
    commit()
    target = to()
    if (target) {
      target.style.viewTransitionName = 'poster'
      target.querySelector('img')?.setAttribute('loading', 'eager')
    }
  })
  transition.finished.finally(() => {
    root.removeAttribute('data-zooming')
    if (target) target.style.viewTransitionName = ''
  })
}

// Reverse the poster transition into precisely the same filter and scroll offset.
export function useWorkZoom() {
  const origin = useRef<{scroll: number, id: string, query: string} | null>(null)
  const poster = (id: string) =>
    document.querySelector<HTMLElement>('.shelf-art[data-work="' + CSS.escape(id) + '"]')
  const detail = () => document.querySelector<HTMLElement>('.detail-art')
  const enter = (id: string, query: string, navigate: () => void) => {
    const position = {scroll: window.scrollY, id, query}
    zoomWork(poster(id), detail, () => {
      navigate()
      origin.current = position
    })
  }
  const leave = (navigate: (query: string) => void) => {
    const position = origin.current
    if (!position) { navigate(''); return }
    zoomWork(detail(), () => poster(position.id), () => navigate(position.query), () => {
      window.scrollTo({top: position.scroll, behavior: 'instant'})
      poster(position.id)?.focus({preventScroll: true})
    })
  }
  return {enter, leave, clear: () => { origin.current = null }}
}

// The underline follows actual text widths, including after the font loads.
export function useMarker(selected: string) {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const marker = ref.current!
    const bar = marker.parentElement!
    const button = bar.querySelector<HTMLElement>('button:is([aria-current], [aria-pressed=true], .active)')
    if (!button) return
    const position = () => {
      marker.style.width = button.offsetWidth + 'px'
      marker.style.transform = 'translateX(' + button.offsetLeft + 'px)'
    }
    position()
    const observer = new ResizeObserver(position)
    observer.observe(bar)
    observer.observe(button)
    return () => observer.disconnect()
  }, [selected])
  return ref
}

// Horizontal drags preview the next cover. Vertical gestures and pinch zoom
// stay with the browser. A short flick commits, a slow short drag springs back.
export function useCoverDrag(index: number, count: number, step: (n: number) => void): HTMLAttributes<HTMLElement> {
  const drag = useRef<{x: number, y: number, start: number, horizontal: boolean} | null>(null)
  function begin(x: number, y: number) {
    drag.current = {x, y, start: performance.now(), horizontal: false}
  }
  function end(el: HTMLElement, x?: number, y?: number) {
    const d = drag.current
    drag.current = null
    el.removeAttribute('data-dragging')
    el.style.removeProperty('--pull')
    el.style.removeProperty('--mix')
    el.querySelector('[data-preview]')?.removeAttribute('data-preview')
    if (!d || x === undefined || y === undefined) return
    const delta = x - d.x
    const distance = Math.abs(delta)
    const speed = distance / Math.max(1, performance.now() - d.start)
    if (distance > Math.abs(y - d.y) * 1.4 &&
        (distance > Math.min(el.offsetWidth * .18, 125) || (speed > .45 && distance > 32))) {
      step(delta < 0 ? 1 : -1)
    }
  }
  function move(el: HTMLElement, x: number, y: number) {
    const d = drag.current
    if (!d) return
    const delta = x - d.x
    if (!d.horizontal) {
      if (Math.max(Math.abs(delta), Math.abs(y - d.y)) < 9) return
      if (Math.abs(delta) < Math.abs(y - d.y) * 1.4) { end(el); return }
      d.horizontal = true
    }
    if (reduced.matches) return
    const fraction = clamp(delta / el.offsetWidth, .5)
    el.setAttribute('data-dragging', '')
    el.style.setProperty('--pull', clamp(delta * .28, 76) + 'px')
    el.style.setProperty('--mix', String(Math.abs(fraction) * 1.75))
    const next = (index + (delta < 0 ? 1 : -1) + count) % count
    const preview = el.querySelectorAll('.issue-art img')[next]
    if (!preview.hasAttribute('data-preview')) {
      el.querySelector('[data-preview]')?.removeAttribute('data-preview')
      preview.setAttribute('data-preview', '')
    }
  }
  return {
    onTouchStart: e => {
      if (e.touches.length !== 1) return end(e.currentTarget)
      begin(e.touches[0].clientX, e.touches[0].clientY)
    },
    onTouchMove: e => move(e.currentTarget, e.touches[0].clientX, e.touches[0].clientY),
    onTouchEnd: e => end(e.currentTarget, e.changedTouches[0].clientX, e.changedTouches[0].clientY),
    onTouchCancel: e => end(e.currentTarget),
    onPointerDown: e => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || (e.target as Element).closest('button')) return
      e.currentTarget.setPointerCapture(e.pointerId)
      begin(e.clientX, e.clientY)
    },
    onPointerMove: e => { if (e.pointerType === 'mouse') move(e.currentTarget, e.clientX, e.clientY) },
    onPointerUp: e => { if (e.pointerType === 'mouse' && drag.current) end(e.currentTarget, e.clientX, e.clientY) },
    onLostPointerCapture: e => { if (e.pointerType === 'mouse' && drag.current) end(e.currentTarget) },
  }
}

export function dismissLayer(node: HTMLElement | null, close: () => void) {
  if (!node || reduced.matches) { close(); return }
  if (node.hasAttribute('data-closing')) return
  node.setAttribute('data-closing', '')
  const exit = node.animate([
    {opacity: 1, translate: '0 0', scale: '1'},
    {opacity: 0, translate: '0 12px', scale: '.97'},
  ], {duration: 165, fill: 'forwards', easing: 'cubic-bezier(.4,0,.7,.3)'})
  exit.onfinish = () => { if (node.isConnected) close() }
}
