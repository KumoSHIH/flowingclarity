import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useViewportReveal } from '../../app/composables/useViewportReveal'

describe('viewport reveal', () => {
  let observerCallback: IntersectionObserverCallback | undefined
  const observe = vi.fn()
  const unobserve = vi.fn()
  const disconnect = vi.fn()
  const removePageFinishHook = vi.fn()

  beforeEach(() => {
    observerCallback = undefined
    observe.mockReset()
    unobserve.mockReset()
    disconnect.mockReset()
    removePageFinishHook.mockReset()

    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 800,
    })
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function () {
      const isBelowViewport = (this as HTMLElement).dataset.position === 'below'
      const top = isBelowViewport ? 1000 : 100

      return {
        x: 0,
        y: top,
        top,
        right: 100,
        bottom: top + 100,
        left: 0,
        width: 100,
        height: 100,
        toJSON: () => ({}),
      }
    })

    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
    vi.stubGlobal('IntersectionObserver', class {
      constructor(callback: IntersectionObserverCallback) {
        observerCallback = callback
      }

      observe = observe
      unobserve = unobserve
      disconnect = disconnect
    })
    vi.stubGlobal('useNuxtApp', () => ({
      hook: vi.fn().mockReturnValue(removePageFinishHook),
    }))
  })

  afterEach(() => {
    document.body.innerHTML = ''
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('keeps visible content stable and starts offscreen content at opacity zero', () => {
    const wrapper = mount(defineComponent({
      setup() {
        useViewportReveal()
      },
      template: `
        <div>
          <p class="item-reveal" data-position="visible">visible</p>
          <p class="item-reveal" data-position="below">below</p>
        </div>
      `,
    }), { attachTo: document.body })

    const visible = wrapper.get('[data-position="visible"]')
    const below = wrapper.get('[data-position="below"]')

    expect(visible.attributes('data-reveal-state')).toBeUndefined()
    expect(below.attributes('data-reveal-state')).toBe('pending')
    expect(observe).toHaveBeenCalledWith(below.element)

    observerCallback?.([
      { isIntersecting: true, target: below.element } as IntersectionObserverEntry,
    ], {} as IntersectionObserver)

    expect(below.attributes('data-reveal-state')).toBe('playing')
    expect(unobserve).toHaveBeenCalledWith(below.element)

    below.element.dispatchEvent(new AnimationEvent('animationend', {
      animationName: 'section-reveal',
    }))
    expect(below.attributes('data-reveal-state')).toBeUndefined()

    wrapper.unmount()
    expect(removePageFinishHook).toHaveBeenCalledOnce()
  })

  it('leaves every reveal target visible when reduced motion is enabled', () => {
    vi.mocked(window.matchMedia).mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList)

    const wrapper = mount(defineComponent({
      setup() {
        useViewportReveal()
      },
      template: '<p class="item-reveal" data-position="below">below</p>',
    }), { attachTo: document.body })

    expect(wrapper.get('.item-reveal').attributes('data-reveal-state')).toBeUndefined()
    expect(observe).not.toHaveBeenCalled()
  })
})
