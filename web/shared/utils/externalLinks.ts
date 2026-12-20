export function isExternalHttpUrl(href?: string): boolean {
  if (!href) return false

  try {
    const url = new URL(href)
    return (url.protocol === 'https:' || url.protocol === 'http:') && Boolean(url.hostname)
  } catch {
    return false
  }
}

export function externalLinkTarget(href?: string): '_blank' | undefined {
  return isExternalHttpUrl(href) ? '_blank' : undefined
}

export function externalLinkRel(href?: string): 'noopener noreferrer' | undefined {
  return isExternalHttpUrl(href) ? 'noopener noreferrer' : undefined
}
