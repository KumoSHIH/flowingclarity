import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const component = readFileSync('app/components/SessionDetail.vue', 'utf8')

function rule(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return component.match(new RegExp(`${escaped} \\{([\\s\\S]*?)\\}`))?.[1]
}

function rules(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return [...component.matchAll(new RegExp(`${escaped} \\{([\\s\\S]*?)\\}`, 'g'))]
    .map(match => match[1])
}

describe('session detail correction styles', () => {
  it('centers the shared method and experience markers', () => {
    const markerRule = rule(
      '.session-detail__methods li::before,\n.session-detail__experience li::before',
    )

    expect(markerRule).toContain('top: 50%;')
    expect(markerRule).toContain('transform: translateY(-50%);')
    expect(markerRule).toContain('background: var(--color-saffron);')
  })

  it('replaces experience row dividers with markers', () => {
    const experienceRules = rules('.session-detail__experience li')
    const rowRule = experienceRules.find(candidate => candidate?.includes('padding: 22px'))
    const listRule = rules('.session-detail__experience')
      .find(candidate => candidate?.includes('padding-left: 16px'))

    expect(listRule).toContain('padding-left: 16px;')
    expect(rowRule).toContain('padding: 22px 0;')
    expect(experienceRules.join('\n')).not.toContain('border-bottom')
  })

  it('uses the approved phone type, portrait ratio, and row rhythm', () => {
    const phoneRules = component.split('@media (max-width: 560px) {')[1]

    expect(phoneRules).toMatch(
      /\.session-detail__portrait-stage--cover \.session-detail__portrait \{[\s\S]*?aspect-ratio: 9 \/ 8;/,
    )
    expect(phoneRules).toMatch(
      /\.session-detail__value,[\s\S]*?\.profile-section > p,[\s\S]*?\.session-detail__experience li \{[\s\S]*?font-size: var\(--type-label-size\);/,
    )
    expect(phoneRules).toMatch(
      /\.session-detail__experience li \{[\s\S]*?padding: 10px 0;/,
    )
  })
})
