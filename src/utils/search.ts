import Fuse, { type FuseResult, type IFuseOptions } from 'fuse.js'
import { type PostIndex } from '../types/PostIndex'

export interface HighlightedPart {
  text: string
  isHighlighted: boolean
}

export interface ProcessedSearchResult {
  id: string
  section: string
  title: string
  date: string
  url: string
  highlightedTitle: HighlightedPart[]
  preview: HighlightedPart[]
  score: number
}

const createFuse = (posts: PostIndex[]): Fuse<PostIndex> => {
  const options: IFuseOptions<PostIndex> = {
    includeMatches: true,
    includeScore: true,
    threshold: 0.4,
    location: 0,
    distance: 100,
    minMatchCharLength: 2,
    keys: [
      {
        name: 'title',
        weight: 0.6
      },
      {
        name: 'description',
        weight: 0.4
      }
    ]
  }

  return new Fuse(posts, options)
}

const highlightText = (
  text: string,
  indices: readonly (readonly [number, number])[]
): HighlightedPart[] => {
  if (!indices || indices.length === 0) {
    return [{ text, isHighlighted: false }]
  }

  const sortedIndices = [...indices].sort((a, b) => a[0] - b[0])
  const parts: HighlightedPart[] = []
  let lastEnd = 0

  for (const [start, end] of sortedIndices) {
    if (start > lastEnd) {
      parts.push({
        text: text.slice(lastEnd, start),
        isHighlighted: false
      })
    }
    parts.push({
      text: text.slice(start, end + 1),
      isHighlighted: true
    })
    lastEnd = end + 1
  }

  if (lastEnd < text.length) {
    parts.push({
      text: text.slice(lastEnd),
      isHighlighted: false
    })
  }

  return parts
}

const extractPreview = (
  text: string,
  indices: readonly (readonly [number, number])[],
  contextLength: number = 30
): { text: string; adjustedIndices: [number, number][] } => {
  if (!indices || indices.length === 0) {
    return {
      text: text.slice(0, contextLength * 2) + (text.length > contextLength * 2 ? '...' : ''),
      adjustedIndices: []
    }
  }

  const firstMatchStart = indices[0][0]
  const lastMatchEnd = indices[indices.length - 1][1]

  const previewStart = Math.max(0, firstMatchStart - contextLength)
  const previewEnd = Math.min(text.length, lastMatchEnd + 1 + contextLength)

  let previewText = text.slice(previewStart, previewEnd)

  if (previewStart > 0) {
    previewText = '...' + previewText
  }
  if (previewEnd < text.length) {
    previewText = previewText + '...'
  }

  const offset = previewStart > 0 ? 3 : 0
  const adjustedIndices = indices.map(([start, end]) => {
    const newStart = start - previewStart + offset
    const newEnd = end - previewStart + offset
    return [newStart, newEnd] as [number, number]
  }).filter(([start, end]) => start >= 0 && end < previewText.length)

  return {
    text: previewText,
    adjustedIndices
  }
}

const processResults = (
  results: FuseResult<PostIndex>[],
  contextLength: number = 30
): ProcessedSearchResult[] => {
  return results.map((result) => {
    const { item, matches, score } = result
    
    let highlightedTitle: HighlightedPart[] = [{ text: item.title, isHighlighted: false }]
    let preview: HighlightedPart[] = []

    const titleMatch = matches?.find(m => m.key === 'title')
    const descMatch = matches?.find(m => m.key === 'description')

    if (titleMatch && titleMatch.indices && titleMatch.indices.length > 0) {
      highlightedTitle = highlightText(item.title, titleMatch.indices)
    }

    if (descMatch && descMatch.indices && descMatch.indices.length > 0 && descMatch.value) {
      const { text, adjustedIndices } = extractPreview(descMatch.value, descMatch.indices, contextLength)
      preview = highlightText(text, adjustedIndices)
    } else if (item.description) {
      const fallbackPreview = item.description.slice(0, contextLength * 2) + (item.description.length > contextLength * 2 ? '...' : '')
      preview = [{ text: fallbackPreview, isHighlighted: false }]
    }

    return {
      id: item.id,
      section: item.section,
      title: item.title,
      date: item.date,
      url: item.url,
      highlightedTitle,
      preview,
      score: score || 0
    }
  })
}

export const useSearch = (posts: PostIndex[]) => {
  const fuse = createFuse(posts)

  const search = (query: string, limit: number = 10): ProcessedSearchResult[] => {
    if (!query || query.trim().length < 2) {
      return []
    }

    const results = fuse.search(query.trim(), { limit })
    return processResults(results, 30)
  }

  return {
    search
  }
}
