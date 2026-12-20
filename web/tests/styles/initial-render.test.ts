import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const appSource = readFileSync('app/app.vue', 'utf8')
const stylesheet = readFileSync('app/assets/css/main.css', 'utf8')
const pageFiles = [
  'app/pages/index.vue',
  'app/pages/about.vue',
  'app/pages/articles/index.vue',
  'app/pages/articles/[slug].vue',
  'app/pages/course/index.vue',
  'app/pages/course/[slug].vue',
  'app/pages/events/index.vue',
  'app/pages/events/[slug].vue',
  'app/pages/session/index.vue',
  'app/pages/session/[slug].vue',
]
const sectionRevealFiles = [
  'app/components/CourseDetail.vue',
  'app/components/CourseOverview.vue',
]
const itemOnlyRevealFiles = [
  'app/pages/index.vue',
  'app/components/HomeIntroduction.vue',
  'app/components/HomeEvents.vue',
  'app/components/HomeCourses.vue',
  'app/components/HomeContact.vue',
  'app/components/AboutOverview.vue',
  'app/components/ArticleOverview.vue',
  'app/components/ArticleDetail.vue',
  'app/components/ArticleRichTextContent.vue',
  'app/components/EventOverview.vue',
  'app/components/EventDetail.vue',
  'app/components/SessionOverview.vue',
  'app/components/SessionDetail.vue',
  'app/components/SharedRelatedArticles.vue',
  'app/components/SharedTestimonials.vue',
]
const standaloneSectionRevealCounts = new Map<string, number>([
  ['app/components/CourseDetail.vue', 2],
  ['app/components/CourseOverview.vue', 1],
])
const itemRevealFiles = [
  'app/components/HomeIntroduction.vue',
  'app/components/HomeEvents.vue',
  'app/components/HomeCourses.vue',
  'app/components/HomeContact.vue',
  'app/components/AboutOverview.vue',
  'app/components/ArticleOverview.vue',
  'app/components/CourseOverview.vue',
  'app/components/CourseDetail.vue',
  'app/components/EventOverview.vue',
  'app/components/EventDetail.vue',
  'app/components/SessionOverview.vue',
  'app/components/SessionDetail.vue',
  'app/components/SharedRelatedArticles.vue',
  'app/components/SharedTestimonials.vue',
]

describe('initial render', () => {
  it('uses the viewport reveal without restoring the old hydration scanner', () => {
    expect(appSource).not.toContain('useRevealMotion')
    expect(appSource).not.toContain('appRoot')
    expect(appSource).toContain('useViewportReveal()')
    expect(appSource).toContain('<NuxtPage />')
  })

  it.each(pageFiles)('renders the page intro class on %s', (pageFile) => {
    const pageSource = readFileSync(pageFile, 'utf8')

    expect(pageSource).toMatch(/<main class="page-intro">/)
  })

  it('runs one CSS-only fade with a reduced-motion fallback', () => {
    expect(stylesheet).toMatch(
      /\.page-intro\s*{[^}]*animation: page-intro-fade 450ms cubic-bezier\(0\.16, 1, 0\.3, 1\) both;/,
    )
    expect(stylesheet).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.page-intro,[\s\S]*?\.section-reveal,[\s\S]*?\.item-reveal\s*{[^}]*animation: none;/,
    )
  })

  it.each(sectionRevealFiles)(
    'marks only standalone below-the-fold sections in %s',
    (sourceFile) => {
      expect(readFileSync(sourceFile, 'utf8')).toContain('section-reveal')
    },
  )

  it.each(itemOnlyRevealFiles)(
    'does not double-fade item-based content in %s',
    (sourceFile) => {
      expect(readFileSync(sourceFile, 'utf8')).not.toContain('section-reveal')
    },
  )

  it.each([...standaloneSectionRevealCounts])(
    'keeps the expected standalone section count in %s',
    (sourceFile, expectedCount) => {
      const source = readFileSync(sourceFile, 'utf8')

      expect(source.match(/section-reveal/g)).toHaveLength(expectedCount)
    },
  )

  it.each(itemRevealFiles)(
    'marks repeated content items in %s',
    (sourceFile) => {
      expect(readFileSync(sourceFile, 'utf8')).toContain('item-reveal')
    },
  )

  it('plays a complete opacity-only entrance after the viewport trigger', () => {
    const revealKeyframes = stylesheet.match(
      /@keyframes section-reveal\s*{[\s\S]*?\n}/,
    )?.[0]

    expect(revealKeyframes).toMatch(/from\s*{[^}]*opacity: 0;/)
    expect(revealKeyframes).toMatch(/to\s*{[^}]*opacity: 1;/)
    expect(revealKeyframes).not.toContain('clip-path')
    expect(stylesheet).toMatch(
      /\.section-reveal\[data-reveal-state="pending"\],[\s\S]*?\.item-reveal\[data-reveal-state="pending"\]\s*{[^}]*opacity: 0;/,
    )
    expect(stylesheet).toMatch(
      /\.section-reveal\[data-reveal-state="playing"\],[\s\S]*?\.item-reveal\[data-reveal-state="playing"\]\s*{[^}]*animation: section-reveal 450ms cubic-bezier\(0\.16, 1, 0\.3, 1\) both;/,
    )
    expect(stylesheet).toMatch(
      /\.item-reveal:nth-child\(3n \+ 2\)\[data-reveal-state="playing"\]\s*{[^}]*animation-delay: 60ms;/,
    )
    expect(stylesheet).toMatch(
      /\.item-reveal:nth-child\(3n \+ 3\)\[data-reveal-state="playing"\]\s*{[^}]*animation-delay: 120ms;/,
    )
    expect(stylesheet).not.toContain('animation-timeline: view')
    expect(stylesheet).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.section-reveal,\s*\.item-reveal\s*{[^}]*opacity: 1;/,
    )
  })
})
