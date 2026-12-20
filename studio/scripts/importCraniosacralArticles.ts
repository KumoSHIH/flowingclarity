import { getCliClient } from 'sanity/cli'

const client = getCliClient({ apiVersion: '2026-03-01' }).withConfig({ perspective: 'raw' })
const shouldPublish = process.argv.includes('--publish')
const shouldUpdate = process.argv.includes('--update')
const shouldVerify = process.argv.includes('--verify')
const categoryId = 'course-category-body'
const tagId = '19d19fb2-ed86-46a4-8cb7-ca4a56bfaa08'

interface SourceDefinition {
  slug: string
  sourceSlug: string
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

interface ParsedBlock {
  style: 'normal' | 'h3'
  text: string
}

const sources: SourceDefinition[] = [
  {
    slug: 'craniosacral-therapy',
    sourceSlug: '%e9%a0%ad%e8%96%a6%e9%aa%a8%e7%99%82%e6%b3%95',
    postId: 4258,
    mediaId: 4259,
    imageAlt: '黑色背景前，一位背對鏡頭的人以白花遮住後頸',
  },
  {
    slug: 'journey-through-challenge',
    sourceSlug: '%e6%8c%91%e6%88%b0%e7%9a%84%e6%97%85%e7%a8%8b',
    postId: 4326,
    mediaId: 2723,
    imageAlt: '藍天下連綿的阿爾卑斯雪山與山谷',
  },
  {
    slug: 'nature-of-healing',
    sourceSlug: '%e7%99%82%e7%99%92%e7%9a%84%e6%9c%ac%e8%b3%aa',
    postId: 4191,
    mediaId: 4192,
    imageAlt: '淺色背景中從土壤長出的幼苗',
  },
  {
    slug: 'waiting-for-flow',
    sourceSlug: '%e7%ad%89%e5%be%85%e9%a0%86%e6%b5%81',
    postId: 4303,
    mediaId: 2724,
    imageAlt: '夕陽映照湖面與遠方山林的倒影',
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

function parseSections(rendered: string) {
  const blocks: ParsedBlock[] = [...extractBodyHtml(rendered).matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .flatMap(match => {
      const html = match[1]!.trim()
      const text = htmlToText(html)
      if (!text) return []
      const isHeading = /^<(?:strong|b)[^>]*>[\s\S]*<\/(?:strong|b)>$/i.test(html)
      return [{ style: isHeading ? 'h3' as const : 'normal' as const, text }]
    })

  if (!blocks.length) throw new Error('Source article has no usable body blocks.')

  const sections: ParsedBlock[][] = []
  const remaining = [...blocks]
  const maxBlocks = 36
  const minBlocks = 18
  while (remaining.length > maxBlocks) {
    const latestSafeSplit = Math.min(maxBlocks, remaining.length - minBlocks)
    let splitAt = latestSafeSplit
    for (let index = latestSafeSplit; index >= minBlocks; index -= 1) {
      if (remaining[index]?.style === 'h3') {
        splitAt = index
        break
      }
    }
    sections.push(remaining.splice(0, splitAt))
  }
  if (remaining.length) sections.push(remaining)

  if (sections.length > 30) throw new Error(`Source article has too many sections (${sections.length}).`)
  return sections
}

function reference(id: string) {
  return { _type: 'reference', _ref: id }
}

function portableTextBlock(block: ParsedBlock, key: string) {
  return {
    _key: key,
    _type: 'block',
    style: block.style,
    markDefs: [],
    children: [{ _key: `${key}-span`, _type: 'span', marks: [], text: block.text }],
  }
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Request failed (${response.status}): ${url}`)
  return response.json() as Promise<T>
}

async function fetchSource(source: SourceDefinition) {
  const post = await fetchJson<WordpressPost>(
    `https://flowingclarity.com/wp-json/wp/v2/posts/${source.postId}?_fields=id,date,slug,title,excerpt,content,featured_media`,
  )
  if (post.id !== source.postId || post.slug !== source.sourceSlug || post.featured_media !== source.mediaId) {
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
  return { source, post, media, title, excerpt, sections }
}

const imported = await Promise.all(sources.map(fetchSource))
const articleIds = sources.map(source => `article-${source.slug}`)
const slugs = sources.map(source => source.slug)
const prerequisites = await client.fetch<{
  category: { _id: string, name: string } | null
  tag: { _id: string, name: string } | null
  collisions: Array<{ _id: string, _rev: string, title?: string, slug?: string }>
}>(`{
  "category": *[_id == $categoryId && _type == "courseCategory"][0]{_id, name},
  "tag": *[_id == $tagId && _type == "articleTag"][0]{_id, name},
  "collisions": *[_type == "article" && (_id in $articleIds || slug.current in $slugs)]{
    _id,
    _rev,
    title,
    "slug": slug.current
  }
}`, { categoryId, tagId, articleIds, slugs })

if (!prerequisites.category || !prerequisites.tag) {
  throw new Error('Required published category or article tag is missing.')
}
if ([shouldPublish, shouldUpdate, shouldVerify].filter(Boolean).length > 1) {
  throw new Error('Choose only one of --publish, --update, or --verify.')
}

const expectedExistingArticles = prerequisites.collisions.length === sources.length
  && prerequisites.collisions.every(article => article._id === `article-${article.slug}` && slugs.includes(article.slug ?? ''))

if (shouldPublish && prerequisites.collisions.length) {
  throw new Error(`Existing article collision; refusing to overwrite: ${JSON.stringify(prerequisites.collisions)}`)
}
if ((shouldUpdate || prerequisites.collisions.length) && !expectedExistingArticles) {
  throw new Error(`Expected all four existing source articles before update: ${JSON.stringify(prerequisites.collisions)}`)
}

console.log(JSON.stringify({
  mode: shouldPublish ? 'publish' : shouldUpdate ? 'update' : shouldVerify ? 'verify' : expectedExistingArticles ? 'update-preview' : 'preview',
  category: prerequisites.category.name,
  tag: prerequisites.tag.name,
  articles: imported.map(item => ({
    slug: item.source.slug,
    title: item.title,
    excerptLength: item.excerpt.length,
    publishedAt: `${item.post.date}+08:00`,
    sections: item.sections.length,
    sectionSizes: item.sections.map(section => section.length),
    sectionStarts: item.sections.map(section => section[0]?.text.slice(0, 32)),
    blocks: item.sections.reduce((total, section) => total + section.length, 0),
    image: item.media.source_url,
  })),
}, null, 2))

if (!shouldPublish && !shouldUpdate && !shouldVerify) {
  console.log(expectedExistingArticles
    ? 'Preview only. Re-run with --update to replace only the four article body fields using revision guards.'
    : 'Preview only. Re-run with --publish to upload images and create the four published articles.')
  process.exit(0)
}

function articleBody(item: typeof imported[number]) {
  return item.sections.map((section, sectionIndex) => ({
    _key: `${item.source.slug}-section-${sectionIndex + 1}`,
    _type: 'articleRichTextSection',
    content: section.map((block, blockIndex) => portableTextBlock(
      block,
      `${item.source.slug}-s${sectionIndex + 1}-b${blockIndex + 1}`,
    )),
  }))
}

if (shouldVerify) {
  const anonymousClient = client.withConfig({ perspective: 'published', token: undefined, useCdn: false })
  const published = await anonymousClient.fetch<Array<{
    _id: string
    slug: string
    sections: number
    sectionSizes: number[]
    blocks: number
  }>>(`*[_type == "article" && _id in $articleIds] | order(_id asc) {
    _id,
    "slug": slug.current,
    "sections": count(body),
    "sectionSizes": body[]{"size": count(content)}.size,
    "blocks": count(body[].content[])
  }`, { articleIds })

  if (published.length !== imported.length) {
    throw new Error(`Anonymous verification returned ${published.length} of ${imported.length} articles.`)
  }
  for (const item of imported) {
    const actual = published.find(article => article._id === `article-${item.source.slug}`)
    const expectedSizes = item.sections.map(section => section.length)
    if (!actual
      || actual.sections !== expectedSizes.length
      || actual.blocks !== expectedSizes.reduce((total, size) => total + size, 0)
      || JSON.stringify(actual.sectionSizes) !== JSON.stringify(expectedSizes)) {
      throw new Error(`Published body verification failed for ${item.source.slug}: ${JSON.stringify(actual)}`)
    }
  }
  console.log(JSON.stringify({ anonymousPublishedVerification: published }, null, 2))
  process.exit(0)
}

if (shouldUpdate) {
  let updateTransaction = client.transaction()
  for (const item of imported) {
    const id = `article-${item.source.slug}`
    const existing = prerequisites.collisions.find(article => article._id === id)!
    updateTransaction = updateTransaction.patch(id, patch => patch
      .ifRevisionId(existing._rev)
      .set({ body: articleBody(item) }))
  }
  const result = await updateTransaction.commit()
  console.log(`updated article bodies: ${result.documentIds.join(', ')}`)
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
    body: articleBody(item),
    relatedArticles: articleIds
      .filter(relatedId => relatedId !== id)
      .map((relatedId, relatedIndex) => ({
        _key: `${item.source.slug}-related-${relatedIndex + 1}`,
        _weak: true,
        ...reference(relatedId),
      })),
    ...(item.excerpt.length >= 50 ? { seoDescription: item.excerpt } : {}),
  })
}

const result = await transaction.commit()
console.log(`published articles: ${result.documentIds.join(', ')}`)
