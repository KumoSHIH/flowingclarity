import { getCliClient } from 'sanity/cli'

const client = getCliClient({ apiVersion: '2026-03-01' })
const shouldPublish = process.argv.includes('--publish')
const categoryId = 'course-category-body'
const tagId = '328dfe1c-c70f-423b-a783-2a89bfcc6e44'

interface SourceDefinition {
  slug: string
  postId: number
  mediaId: number
  imageAlt: string
}

interface WordpressPost {
  id: number
  date: string
  slug: string
  title: { rendered: string }
  excerpt: { rendered: string }
  content: { rendered: string }
  featured_media: number
}

interface WordpressMedia {
  id: number
  source_url: string
}

interface ParsedSection {
  heading?: string
  paragraphs: string[]
}

const sources: SourceDefinition[] = [
  {
    slug: 'neeten01',
    postId: 5294,
    mediaId: 5295,
    imageAlt: '深綠色草地上數朵白色蒲公英種子球',
  },
  {
    slug: 'neeten02',
    postId: 5312,
    mediaId: 5297,
    imageAlt: '晨昏暖色天空下層疊延伸的山脈',
  },
  {
    slug: 'neeten03',
    postId: 5323,
    mediaId: 5293,
    imageAlt: '陽光穿過覆滿青苔的森林樹幹',
  },
  {
    slug: 'neeten04',
    postId: 5328,
    mediaId: 5291,
    imageAlt: '晨霧中的山谷、河流與樹林',
  },
  {
    slug: 'neeten05',
    postId: 5339,
    mediaId: 5296,
    imageAlt: '沾著水珠的綠色葉片特寫',
  },
]

function decodeHtml(value: string) {
  return value
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
}

function htmlToText(value: string) {
  return decodeHtml(value)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\r/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
}

function extractBodyHtml(rendered: string) {
  const newsTextIndex = rendered.indexOf('news-text')
  if (newsTextIndex < 0) throw new Error('Source article is missing the news-text container.')
  const marker = '<div class="elementor-widget-container">'
  const contentStart = rendered.indexOf(marker, newsTextIndex)
  if (contentStart < 0) throw new Error('Source article is missing its text widget.')
  const bodyStart = contentStart + marker.length
  const bodyEnd = rendered.indexOf('</div>', bodyStart)
  if (bodyEnd < 0) throw new Error('Source article text widget is not closed.')
  return rendered.slice(bodyStart, bodyEnd)
}

function parseSections(rendered: string): ParsedSection[] {
  const paragraphHtml = [...extractBodyHtml(rendered).matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .map(match => match[1]!.trim())
  const sections: ParsedSection[] = []
  let current: ParsedSection = { paragraphs: [] }

  const flush = () => {
    if (!current.paragraphs.length) return
    sections.push(current)
    current = { paragraphs: [] }
  }

  for (const html of paragraphHtml) {
    const headingMatch = html.match(/^<(?:strong|b)[^>]*>([\s\S]*?)<\/(?:strong|b)>$/i)
    if (headingMatch) {
      flush()
      current.heading = htmlToText(headingMatch[1]!)
      continue
    }
    const text = htmlToText(html)
    if (text) current.paragraphs.push(text)
  }
  flush()

  if (!sections.length) throw new Error('Source article has no usable body sections.')
  if (sections.length > 30) throw new Error(`Source article has too many sections (${sections.length}).`)
  if (sections.some(section => section.paragraphs.length > 40)) {
    throw new Error('Source article has a section with more than 40 paragraphs.')
  }
  return sections
}

function reference(id: string) {
  return { _type: 'reference', _ref: id }
}

function portableTextBlock(text: string, key: string) {
  return {
    _key: key,
    _type: 'block',
    style: 'normal',
    markDefs: [],
    children: [{ _key: `${key}-span`, _type: 'span', marks: [], text }],
  }
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Request failed (${response.status}): ${url}`)
  return response.json() as Promise<T>
}

async function fetchSource(source: SourceDefinition) {
  const posts = await fetchJson<WordpressPost[]>(
    `https://flowingclarity.com/wp-json/wp/v2/posts?slug=${source.slug}&_fields=id,date,slug,title,excerpt,content,featured_media`,
  )
  const post = posts[0]
  if (!post || post.id !== source.postId || post.slug !== source.slug || post.featured_media !== source.mediaId) {
    throw new Error(`Source identity changed for ${source.slug}; refusing to import.`)
  }
  const media = await fetchJson<WordpressMedia>(
    `https://flowingclarity.com/wp-json/wp/v2/media/${source.mediaId}?_fields=id,source_url`,
  )
  if (media.id !== source.mediaId || !media.source_url.startsWith('https://flowingclarity.com/')) {
    throw new Error(`Featured media changed for ${source.slug}; refusing to import.`)
  }
  const title = htmlToText(post.title.rendered)
  const excerpt = htmlToText(post.excerpt.rendered)
  const sections = parseSections(post.content.rendered)
  if (title.length < 4 || title.length > 50) throw new Error(`Invalid title length for ${source.slug}.`)
  if (excerpt.length < 30 || excerpt.length > 140) throw new Error(`Invalid excerpt length for ${source.slug}.`)
  if (sections.some(section => section.heading && (section.heading.length < 4 || section.heading.length > 60))) {
    throw new Error(`Invalid section heading length for ${source.slug}.`)
  }
  return { source, post, media, title, excerpt, sections }
}

const imported = await Promise.all(sources.map(fetchSource))
const articleIds = sources.map(source => `article-${source.slug}`)
const slugs = sources.map(source => source.slug)
const prerequisites = await client.fetch<{
  category: { _id: string, name: string } | null
  tag: { _id: string, name: string } | null
  collisions: Array<{ _id: string, title?: string, slug?: string }>
}>(`{
  "category": *[_id == $categoryId && _type == "courseCategory"][0]{_id, name},
  "tag": *[_id == $tagId && _type == "articleTag"][0]{_id, name},
  "collisions": *[_type == "article" && (_id in $articleIds || slug.current in $slugs)]{
    _id,
    title,
    "slug": slug.current
  }
}`, { categoryId, tagId, articleIds, slugs })

if (!prerequisites.category || !prerequisites.tag) {
  throw new Error('Required published category or article tag is missing.')
}
if (prerequisites.collisions.length) {
  throw new Error(`Existing article collision; refusing to overwrite: ${JSON.stringify(prerequisites.collisions)}`)
}

console.log({
  mode: shouldPublish ? 'publish' : 'preview',
  category: prerequisites.category.name,
  tag: prerequisites.tag.name,
  articles: imported.map(item => ({
    slug: item.source.slug,
    title: item.title,
    publishedAt: `${item.post.date}+08:00`,
    sections: item.sections.length,
    paragraphs: item.sections.reduce((total, section) => total + section.paragraphs.length, 0),
    image: item.media.source_url,
  })),
})

if (!shouldPublish) {
  console.log('Preview only. Re-run with --publish to upload images and create the five published articles.')
  process.exit(0)
}

const uploadedAssets = []
for (const item of imported) {
  const response = await fetch(item.media.source_url)
  if (!response.ok) throw new Error(`Image download failed (${response.status}): ${item.media.source_url}`)
  const contentType = response.headers.get('content-type') || 'image/jpeg'
  const filename = new URL(item.media.source_url).pathname.split('/').at(-1) || `${item.source.slug}.jpg`
  const asset = await client.assets.upload('image', Buffer.from(await response.arrayBuffer()), {
    contentType,
    filename,
  })
  uploadedAssets.push(asset)
  console.log(`uploaded image: ${item.source.slug} -> ${asset._id}`)
}

let transaction = client.transaction()
for (const [articleIndex, item] of imported.entries()) {
  const id = articleIds[articleIndex]!
  transaction = transaction.create({
    _id: id,
    _type: 'article',
    title: item.title,
    slug: { _type: 'slug', current: item.source.slug },
    category: reference(categoryId),
    tags: [{ _key: `${item.source.slug}-tag`, ...reference(tagId) }],
    excerpt: item.excerpt,
    publishedAt: new Date(`${item.post.date}+08:00`).toISOString(),
    coverImage: {
      _type: 'image',
      asset: reference(uploadedAssets[articleIndex]!._id),
      alt: item.source.imageAlt,
    },
    heroStyle: 'split',
    body: item.sections.map((section, sectionIndex) => ({
      _key: `${item.source.slug}-section-${sectionIndex + 1}`,
      _type: 'articleRichTextSection',
      ...(section.heading ? { heading: section.heading } : {}),
      content: section.paragraphs.map((paragraph, paragraphIndex) => portableTextBlock(
        paragraph,
        `${item.source.slug}-s${sectionIndex + 1}-p${paragraphIndex + 1}`,
      )),
    })),
    relatedArticles: articleIds
      .filter(relatedId => relatedId !== id)
      .map((relatedId, relatedIndex) => ({
        _key: `${item.source.slug}-related-${relatedIndex + 1}`,
        _weak: true,
        ...reference(relatedId),
      })),
    seoTitle: item.title,
    seoDescription: item.excerpt,
  })
}

const result = await transaction.commit()
console.log(`published articles: ${result.documentIds.join(', ')}`)
