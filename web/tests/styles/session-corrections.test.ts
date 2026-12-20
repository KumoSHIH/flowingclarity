import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const component = readFileSync('app/components/SessionOverview.vue', 'utf8')

function rule(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return component.match(new RegExp(`${escaped} \\{([\\s\\S]*?)\\}`))?.[1]
}

describe('session overview correction styles', () => {
  it('centers each service marker against its text block', () => {
    const markerRule = rule('.practitioner-row__methods li::before')

    expect(markerRule).toContain('top: 50%;')
    expect(markerRule).toContain('transform: translateY(-50%);')
    expect(markerRule).not.toContain('top: 0.72em;')
  })

  it('uses checkbox affordances without restoring filter underlines', () => {
    const buttonRule = rule('.session-filters__options button')
    const checkboxRule = rule('.session-filters__options button::before')
    const selectedRule = rule('.session-filters__options button[aria-pressed="true"]::before')
    const labelRule = rule('.session-filters__label')

    expect(buttonRule).toContain('display: flex;')
    expect(buttonRule).toContain('min-width: 0;')
    expect(buttonRule).toContain('white-space: normal;')
    expect(buttonRule).toContain('overflow-wrap: anywhere;')
    expect(buttonRule).not.toContain('border-bottom')
    expect(checkboxRule).toContain('border: 1px solid')
    expect(selectedRule).toContain('background: var(--color-oxblood);')
    expect(labelRule).toContain('min-width: 0;')
    expect(labelRule).toContain('white-space: normal;')
    expect(labelRule).toContain('overflow-wrap: anywhere;')
  })

  it('uses 14px label typography and 45px column gaps on phones', () => {
    const phoneRules = component
      .split('@media (max-width: 620px) {')[1]
      ?.split('@media (max-width: 359px) {')[0]

    expect(phoneRules).toMatch(
      /\.session-filters__options button \{[\s\S]*?font-size: var\(--type-label-size\);/,
    )
    expect(phoneRules).toMatch(
      /\.practitioner-row > a \{[\s\S]*?gap: 0 45px;/,
    )
  })

  it('caps row content at 1300px while its parent owns the full-width divider', () => {
    const rowRule = rule('.practitioner-row')
    const linkRule = rule('.practitioner-row > a')
    const headerRule = rule('.session-results__header')
    const headerInnerRule = rule('.session-results__header-inner')

    expect(rowRule).toContain('border-bottom: 1px solid')
    expect(linkRule).toContain('width: min(100%, 1300px);')
    expect(linkRule).not.toContain('border-bottom')
    expect(headerRule).toContain('border-bottom: 1px solid')
    expect(headerInnerRule).toContain('width: min(100%, 1300px);')
    expect(headerInnerRule).not.toContain('border-bottom')
  })
})
