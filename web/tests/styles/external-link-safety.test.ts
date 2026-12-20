import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

function vueFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return vueFiles(path)
    return entry.name.endsWith('.vue') ? [path] : []
  })
}

describe('external link safety', () => {
  it('pairs every new-tab link with noopener and noreferrer', () => {
    for (const file of vueFiles('app')) {
      const source = readFileSync(file, 'utf8')
      const linkTags = source.match(/<(?:a|NuxtLink)\b[\s\S]*?>/g) ?? []

      for (const tag of linkTags) {
        if (!tag.includes('target="_blank"')) continue
        expect(tag, file).toContain('rel="noopener noreferrer"')
      }
    }
  })

  it('pairs the shared dynamic target and rel helpers', () => {
    for (const file of vueFiles('app')) {
      const source = readFileSync(file, 'utf8')
      const linkTags = source.match(/<(?:a|component)\b[\s\S]*?>/g) ?? []

      for (const tag of linkTags) {
        if (!tag.includes(':target="externalLinkTarget(')) continue
        expect(tag, file).toContain(':rel="externalLinkRel(')
      }
    }
  })
})
