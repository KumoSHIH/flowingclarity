import { describe, expect, it } from 'vitest'
import {
  externalLinkRel,
  externalLinkTarget,
  isExternalHttpUrl,
} from '../../shared/utils/externalLinks'

describe('external link behavior', () => {
  it.each([
    'https://example.com/path',
    'http://example.com/path',
  ])('opens an external HTTP(S) URL in a protected new tab: %s', (href) => {
    expect(isExternalHttpUrl(href)).toBe(true)
    expect(externalLinkTarget(href)).toBe('_blank')
    expect(externalLinkRel(href)).toBe('noopener noreferrer')
  })

  it.each([
    '/course',
    '/about#聯絡我們',
    '#registration',
    'mailto:hello@example.com',
    'tel:+88670000000',
    'javascript:alert(1)',
    undefined,
  ])('keeps non-external destinations in the current context: %s', (href) => {
    expect(isExternalHttpUrl(href)).toBe(false)
    expect(externalLinkTarget(href)).toBeUndefined()
    expect(externalLinkRel(href)).toBeUndefined()
  })
})
