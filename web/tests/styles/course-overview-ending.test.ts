import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const source = readFileSync(
  resolve(process.cwd(), 'app/components/CourseOverview.vue'),
  'utf8',
)

describe('course overview ending section', () => {
  it('aligns its outer edges with the course group content width', () => {
    expect(source).toMatch(
      /\.course-ending\s*\{[^}]*margin-inline: clamp\(28px, 4vw, 72px\);[^}]*margin-bottom: clamp\(72px, 8vw, 120px\);[^}]*margin-top: 100px;[^}]*min-height: 450px;/,
    )
    expect(source).toMatch(
      /@media \(max-width: 1023px\)[\s\S]*?\.course-ending\s*\{[^}]*margin-inline: var\(--page-gutter-mobile\);/,
    )
  })

  it('uses the previous text-and-action composition without an image region', () => {
    expect(source).toMatch(
      /\.course-ending > div\s*\{[^}]*min-height: 400px;[^}]*display: flex;[^}]*align-items: center;[^}]*flex-direction: column;[^}]*justify-content: space-between;/,
    )
    expect(source).not.toMatch(/course-ending[^\n]*figure/)
  })

  it('removes fixed heights on narrow layouts and scales the mobile heading down', () => {
    expect(source).toMatch(
      /@media \(max-width: 1023px\)[\s\S]*?\.course-ending,\s*\.course-ending > div\s*\{[^}]*min-height: unset;[^}]*\}/,
    )
    expect(source).toMatch(
      /@media \(max-width: 1023px\)[\s\S]*?\.course-ending\s*\{[^}]*margin-top: 50px;/,
    )
    expect(source).toMatch(
      /@media \(max-width: 767px\)[\s\S]*?\.course-ending h2\s*\{[^}]*font-size: var\(--type-title-md-size\);/,
    )
  })

  it('uses the current saffron surface and understated arrow link treatment', () => {
    expect(source).toMatch(
      /\.course-ending\s*\{[^}]*color: var\(--color-ink\);[^}]*background: var\(--color-saffron\);/,
    )
    expect(source).toMatch(
      /\.course-ending h2\s*\{[^}]*font-size: var\(--type-title-lg-size\);/,
    )
    expect(source).toMatch(
      /\.course-ending a\s*\{[^}]*background: transparent;[^}]*border-bottom: 1px solid currentColor;/,
    )
    expect(source).toMatch(
      /\.course-ending__icon\s*\{[^}]*width: 20px;[^}]*stroke: currentColor;/,
    )
    expect(source).toMatch(
      /\.course-ending a:is\(:hover, :focus-visible\) \.course-ending__icon\s*\{[^}]*transform: translateX\(4px\);/,
    )
  })
})
