import { nextTick, onBeforeUnmount, onMounted } from 'vue'

const revealSelector = '.section-reveal, .item-reveal'
const pendingState = 'pending'
const playingState = 'playing'

export function useViewportReveal() {
  if (import.meta.server) return

  const nuxtApp = useNuxtApp()
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const preparedElements = new WeakSet<Element>()
  let observer: IntersectionObserver | undefined
  let removePageFinishHook: (() => void) | undefined

  function finishReveal(element: HTMLElement) {
    element.removeAttribute('data-reveal-state')
  }

  function finishRevealAnimation(event: AnimationEvent) {
    if (event.animationName !== 'section-reveal') return

    const element = event.currentTarget as HTMLElement
    element.removeEventListener('animationend', finishRevealAnimation)
    finishReveal(element)
  }

  function revealWithoutMotion() {
    document.querySelectorAll<HTMLElement>(revealSelector).forEach(finishReveal)
    observer?.disconnect()
  }

  function prepareElement(element: HTMLElement) {
    if (preparedElements.has(element)) return
    preparedElements.add(element)

    const bounds = element.getBoundingClientRect()
    const isAlreadyVisible = bounds.top < window.innerHeight && bounds.bottom > 0

    if (isAlreadyVisible || reducedMotion.matches || !observer) {
      finishReveal(element)
      return
    }

    element.dataset.revealState = pendingState
    observer.observe(element)
  }

  function prepareRevealElements() {
    document
      .querySelectorAll<HTMLElement>(revealSelector)
      .forEach(prepareElement)
  }

  function handleReducedMotionChange(event: MediaQueryListEvent) {
    if (event.matches) revealWithoutMotion()
  }

  onMounted(() => {
    if (reducedMotion.matches || !('IntersectionObserver' in window)) {
      revealWithoutMotion()
      return
    }

    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue

        const element = entry.target as HTMLElement
        element.dataset.revealState = playingState
        observer?.unobserve(element)
        element.addEventListener('animationend', finishRevealAnimation)
      }
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -4% 0px',
    })

    prepareRevealElements()
    reducedMotion.addEventListener('change', handleReducedMotionChange)
    removePageFinishHook = nuxtApp.hook('page:finish', async () => {
      await nextTick()
      prepareRevealElements()
    })
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    reducedMotion.removeEventListener('change', handleReducedMotionChange)
    removePageFinishHook?.()
    revealWithoutMotion()
  })
}
