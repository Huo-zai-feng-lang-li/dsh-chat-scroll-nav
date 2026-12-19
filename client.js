window.__ModuleLoader__.load({
  id: 'dsh-chat-scroll-nav',
  factory(require) {
    const React = require('react')
    const { useCallback, useEffect, useRef, useState } = React
    const h = React.createElement

    const NS = 'dsh-chat-scroll-nav'
    const SAFE_MARGIN = 20
    const BUTTON_GAP = 8
    const COMPOSER_GAP = 16

    const CSS = `
      .dsh-chat-scroll-nav-button {
        position: fixed;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        padding: 0;
        border: 0;
        border-radius: 100px;
        corner-shape: round;
        box-sizing: border-box;
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-button-floating-fill);
        box-shadow: var(--dsw-elevation-panel);
        --dsw-elevation-stroke-color: var(--dsw-alias-border-l3);
        cursor: pointer;
        pointer-events: auto;
        z-index: 10;
        line-height: 0;
        -webkit-tap-highlight-color: transparent;
        transition: background-color 120ms ease, opacity 120ms ease, transform 120ms ease;
      }
      .dsh-chat-scroll-nav-button:hover {
        background: var(--dsw-alias-button-floating-hover);
      }
      .dsh-chat-scroll-nav-button:active {
        transform: scale(0.96);
      }
      .dsh-chat-scroll-nav-button:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
      }
      .dsh-chat-scroll-nav-button:disabled {
        opacity: 0.35;
        cursor: default;
        transform: none;
      }
      .dsh-chat-scroll-nav-button:disabled:hover {
        background: var(--dsw-alias-button-floating-fill);
      }
      @media (prefers-reduced-motion: reduce) {
        .dsh-chat-scroll-nav-button {
          transition: none;
        }
      }
    `

    function scrollParentOf(element) {
      let parent = element.parentElement
      while (parent !== null) {
        const style = getComputedStyle(parent)
        if (/(auto|scroll|overlay)/.test(style.overflowY) && parent.scrollHeight > parent.clientHeight + 1) {
          return parent
        }
        parent = parent.parentElement
      }
      return null
    }

    /** Pick the visible transcript; split views use the pane occupying the most viewport space. */
    function chooseChat() {
      let best = null
      let bestVisible = 0
      for (const column of document.querySelectorAll('[data-chat-flow]')) {
        const columnRect = column.getBoundingClientRect()
        if (columnRect.width <= 0 || columnRect.height <= 0) continue
        const scrollport = column.closest('[data-conversation-scroll]') || scrollParentOf(column)
        if (scrollport === null) continue
        const scrollRect = scrollport.getBoundingClientRect()
        if (scrollRect.width <= 0 || scrollRect.height <= 0) continue
        const visible = Math.max(0, Math.min(scrollRect.bottom, window.innerHeight) - Math.max(scrollRect.top, 0))
        if (visible > bestVisible) {
          bestVisible = visible
          best = { column, scrollport }
        }
      }
      return best
    }

    function visibleUserRows(column) {
      const rows = []
      const elements = column.querySelectorAll('[data-chat-flow-kind="user"]')
      for (let index = 0; index < elements.length; index += 1) {
        const element = elements[index]
        if (element.getClientRects().length === 0) continue
        const rect = element.getBoundingClientRect()
        if (rect.height <= 0) continue
        rows.push({
          index,
          element,
          key: element.getAttribute('data-chat-node-key')
            || element.getAttribute('data-chat-flow-key')
            || String(index),
          rect,
        })
      }
      return rows
    }

    function visibleDownButton(column) {
      const root = column.parentElement === null ? null : column.parentElement.parentElement
      const frame = root === null ? null : root.parentElement
      if (frame === null) return null
      for (const button of frame.querySelectorAll(':scope > div > button')) {
        const rect = button.getBoundingClientRect()
        const style = getComputedStyle(button)
        const marginTop = Number.parseFloat(style.marginTop)
        if (rect.width >= 32 && rect.width <= 36 && rect.height >= 32 && rect.height <= 36
          && marginTop <= -30 && marginTop >= -38
          && rect.bottom > 0 && rect.top < window.innerHeight) {
          return button
        }
      }
      return null
    }

    function visibleComposer() {
      let topmost = null
      for (const element of document.querySelectorAll('[data-composer-seat], [data-composer-dock], [data-composer-card]')) {
        const rect = element.getBoundingClientRect()
        if (rect.width <= 0 || rect.height <= 0 || rect.bottom <= 0 || rect.top >= window.innerHeight) continue
        if (topmost === null || rect.top < topmost.getBoundingClientRect().top) topmost = element
      }
      return topmost
    }

    function nearestBefore(rows, viewportTop, limit) {
      let target = null
      for (let index = 0; index < limit; index += 1) {
        const row = rows[index]
        if (row.rect.top >= viewportTop - 1) continue
        if (target === null || row.rect.top > target.rect.top) target = row
      }
      return target
    }

    function nearestAfter(rows, viewportBottom, start) {
      let target = null
      for (let index = start; index < rows.length; index += 1) {
        const row = rows[index]
        if (row.rect.top <= viewportBottom + 1) continue
        if (target === null || row.rect.top < target.rect.top) target = row
      }
      return target
    }

    function measure() {
      const chat = chooseChat()
      if (chat === null) return { visible: false, canPrevious: false, canNext: false, right: 0, previousBottom: 0, nextBottom: 0, sessionKey: null }
      const sessionElement = chat.column.closest('[data-conversation-session]')
      const sessionKey = sessionElement === null ? null : sessionElement.getAttribute('data-conversation-session')
      const rows = visibleUserRows(chat.column)
      if (rows.length === 0) return { visible: false, canPrevious: false, canNext: false, right: 0, previousBottom: 0, nextBottom: 0, sessionKey }
      const scrollRect = chat.scrollport.getBoundingClientRect()
      const columnRect = chat.column.getBoundingClientRect()
      const canPrevious = nearestBefore(rows, scrollRect.top, rows.length) !== null
      const canNext = nearestAfter(rows, scrollRect.bottom, 0) !== null
      const down = visibleDownButton(chat.column)
      const composer = visibleComposer()
      const nextBottom = down !== null
        ? down.getBoundingClientRect().top - BUTTON_GAP
        : (composer === null ? scrollRect.bottom : composer.getBoundingClientRect().top) - COMPOSER_GAP
      const previousBottom = nextBottom - 34 - BUTTON_GAP
      return {
        visible: true,
        canPrevious,
        canNext,
        right: Math.max(8, window.innerWidth - columnRect.right),
        previousBottom: Math.max(8, window.innerHeight - previousBottom),
        nextBottom: Math.max(8, window.innerHeight - nextBottom),
        sessionKey,
      }
    }

    function sameUi(left, right) {
      return left.visible === right.visible
        && left.canPrevious === right.canPrevious
        && left.canNext === right.canNext
        && Math.abs(left.right - right.right) < 0.5
        && Math.abs(left.previousBottom - right.previousBottom) < 0.5
        && Math.abs(left.nextBottom - right.nextBottom) < 0.5
    }

    function ScrollNav({ t, locale }) {
      const [ui, setUi] = useState({ visible: false, canPrevious: false, canNext: false, right: 0, previousBottom: 0, nextBottom: 0 })
      const [, setLocaleRevision] = useState(0)
      const previousJump = useRef(null)
      const nextJump = useRef(null)
      const lastSessionKey = useRef(null)
      const frameRequest = useRef(0)

      const schedule = useCallback(() => {
        if (frameRequest.current !== 0) return
        frameRequest.current = requestAnimationFrame(() => {
          frameRequest.current = 0
          const next = measure()
          if (!next.visible || next.sessionKey !== lastSessionKey.current) {
            previousJump.current = null
            nextJump.current = null
            lastSessionKey.current = next.sessionKey
          }
          setUi(previous => (sameUi(previous, next) ? previous : next))
        })
      }, [])

      useEffect(() => {
        const stopLocale = locale.subscribe(() => setLocaleRevision(revision => revision + 1))
        return stopLocale
      }, [locale])

      useEffect(() => {
        const clearAnchorKey = event => {
          if (event.type === 'keydown') {
            const navigationKey = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)
            if (!navigationKey) return
          }
          const target = event.target
          if (!(target instanceof Element)) return
          if (target.closest('[data-conversation-scroll]') === null && target.closest('[data-chat-flow]') === null) return
          previousJump.current = null
          nextJump.current = null
        }
        const resizeObserver = new ResizeObserver(schedule)
        let observedScroller = null
        let observedComposer = null
        const mutationObserver = new MutationObserver(schedule)
        mutationObserver.observe(document.documentElement, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['data-chat-flow-kind', 'data-chat-following-tail', 'hidden'],
        })
        window.addEventListener('scroll', schedule, true)
        window.addEventListener('resize', schedule, true)
        document.addEventListener('wheel', clearAnchorKey, { capture: true, passive: true })
        document.addEventListener('touchstart', clearAnchorKey, { capture: true, passive: true })
        document.addEventListener('pointerdown', clearAnchorKey, { capture: true, passive: true })
        document.addEventListener('keydown', clearAnchorKey, true)
        const observeScroller = () => {
          const chat = chooseChat()
          const scroller = chat === null ? null : chat.scrollport
          const composer = visibleComposer()
          if (scroller !== observedScroller || composer !== observedComposer) {
            resizeObserver.disconnect()
            observedScroller = scroller
            observedComposer = composer
            if (scroller !== null) resizeObserver.observe(scroller)
            if (composer !== null) resizeObserver.observe(composer)
          }
          schedule()
        }
        observeScroller()
        const resizeTimer = window.setInterval(observeScroller, 1000)
        schedule()
        return () => {
          window.clearInterval(resizeTimer)
          if (frameRequest.current !== 0) cancelAnimationFrame(frameRequest.current)
          mutationObserver.disconnect()
          resizeObserver.disconnect()
          window.removeEventListener('scroll', schedule, true)
          window.removeEventListener('resize', schedule, true)
          document.removeEventListener('wheel', clearAnchorKey, { capture: true })
          document.removeEventListener('touchstart', clearAnchorKey, { capture: true })
          document.removeEventListener('pointerdown', clearAnchorKey, { capture: true })
          document.removeEventListener('keydown', clearAnchorKey, true)
          previousJump.current = null
          nextJump.current = null
        }
      }, [schedule])

      const goPrevious = useCallback(() => {
        const chat = chooseChat()
        if (chat === null) return
        const rows = visibleUserRows(chat.column)
        if (rows.length === 0) return
        const current = previousJump.current
        let limit = rows.length
        if (current !== null) {
          const currentIndex = rows.findIndex(row => row.key === current.key)
          if (currentIndex >= 0) limit = currentIndex
        }
        const scrollRect = chat.scrollport.getBoundingClientRect()
        const target = nearestBefore(rows, scrollRect.top, limit)
        if (target === null) return
        const delta = target.rect.top - scrollRect.top
        const reduce = window.matchMedia !== undefined
          && window.matchMedia('(prefers-reduced-motion: reduce)').matches
        chat.scrollport.scrollTo({
          top: chat.scrollport.scrollTop + delta - SAFE_MARGIN,
          behavior: reduce ? 'auto' : 'smooth',
        })
        previousJump.current = { key: target.key, at: Date.now() }
        nextJump.current = null
      }, [])

      const goNext = useCallback(() => {
        const chat = chooseChat()
        if (chat === null) return
        const rows = visibleUserRows(chat.column)
        if (rows.length === 0) return
        let start = 0
        const current = nextJump.current
        if (current !== null) {
          const currentIndex = rows.findIndex(row => row.key === current.key)
          if (currentIndex >= 0) start = currentIndex + 1
        }
        const scrollRect = chat.scrollport.getBoundingClientRect()
        const target = nearestAfter(rows, scrollRect.bottom, start)
        if (target === null) return
        const delta = target.rect.top - scrollRect.top
        const reduce = window.matchMedia !== undefined
          && window.matchMedia('(prefers-reduced-motion: reduce)').matches
        chat.scrollport.scrollTo({
          top: chat.scrollport.scrollTop + delta - SAFE_MARGIN,
          behavior: reduce ? 'auto' : 'smooth',
        })
        nextJump.current = { key: target.key, at: Date.now() }
        previousJump.current = null
      }, [])

      const previousLabel = t('previousPrompt') || 'Previous prompt'
      const nextLabel = t('nextPrompt') || 'Next prompt'
      const button = (key, direction, label, disabled, bottom, onClick, path) => h('button', {
        key,
        type: 'button',
        className: 'dsh-chat-scroll-nav-button',
        'data-dsh-chat-scroll-nav': direction,
        'aria-label': label,
        'aria-disabled': disabled ? 'true' : 'false',
        title: label,
        disabled,
        style: { right: `${String(ui.right)}px`, bottom: `${String(bottom)}px` },
        onClick,
      }, h('svg', {
        width: 16,
        height: 16,
        viewBox: '0 0 16 16',
        'aria-hidden': true,
        style: { display: 'block', pointerEvents: 'none' },
      }, h('path', {
        d: path,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.5,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      })))
      return h(React.Fragment, null,
        h('style', { key: 'styles' }, CSS),
        ui.visible && button('previous', 'previous', previousLabel, !ui.canPrevious, ui.previousBottom, goPrevious, 'M8 13V4M4.8 7.2 8 4l3.2 3.2'),
        ui.visible && button('next', 'next', nextLabel, !ui.canNext, ui.nextBottom, goNext, 'M8 3v9M4.8 8.8 8 12l3.2-3.2'),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, {
          en: { previousPrompt: 'Previous prompt', nextPrompt: 'Next prompt' },
          zh: { previousPrompt: '上一条提问', nextPrompt: '下一条提问' },
        }))
        const t = ctx.locale.bind(NS)
        const Entry = () => h(ScrollNav, { t, locale: ctx.locale })
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'dsh-chat-scroll-nav',
          order: 30,
        }, Entry))
      },
    }
  },
})
