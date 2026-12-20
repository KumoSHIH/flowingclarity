import { getCliClient } from 'sanity/cli'

interface ReferenceValue {
  _ref?: string
  _weak?: boolean
  [key: string]: unknown
}

interface ReferencingDocument {
  _id: string
  _rev: string
  articleRelated?: ReferenceValue[]
  courseRelated?: ReferenceValue[]
}

const client = getCliClient({ apiVersion: '2026-03-01' }).withConfig({ perspective: 'raw' })
const phase = process.argv.at(-1)

const query = `*[
  (_type == "article" && count(relatedArticles[defined(_ref) && _weak != true]) > 0) ||
  (_type == "course" && count(detail.relatedArticles[defined(_ref) && _weak != true]) > 0)
]{
  _id,
  _rev,
  "articleRelated": select(_type == "article" => relatedArticles),
  "courseRelated": select(_type == "course" => detail.relatedArticles)
}`

function makeWeak(references: ReferenceValue[] | undefined) {
  return references?.map(reference => reference._ref
    ? { ...reference, _weak: true }
    : reference)
}

async function inspect() {
  const documents = await client.fetch<ReferencingDocument[]>(query)
  const referenceCount = documents.reduce((count, document) => (
    count + (document.articleRelated ?? document.courseRelated ?? [])
      .filter(reference => reference._ref && reference._weak !== true).length
  ), 0)
  console.log({ documents: documents.length, references: referenceCount, ids: documents.map(({ _id }) => _id) })
}

async function migrate() {
  const documents = await client.fetch<ReferencingDocument[]>(query)
  if (documents.length === 0) {
    console.log('No strong related-article references found.')
    return
  }

  let transaction = client.transaction()
  for (const document of documents) {
    transaction = transaction.patch(document._id, patch => {
      const guardedPatch = patch.ifRevisionId(document._rev)
      if (document.articleRelated) {
        return guardedPatch.set({ relatedArticles: makeWeak(document.articleRelated) })
      }
      return guardedPatch.set({ 'detail.relatedArticles': makeWeak(document.courseRelated) })
    })
  }

  const result = await transaction.commit()
  console.log(`Converted related-article references to weak references in ${result.documentIds.length} document(s).`)
}

if (phase === 'inspect') await inspect()
else if (phase === 'migrate') await migrate()
else throw new Error('Use one phase: inspect, migrate')
