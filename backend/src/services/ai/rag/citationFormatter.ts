import type { SearchResultItem } from '../vectorSearchService.js';

export interface VerifiableCitation {
  chunkId: string;
  documentId: string;
  title: string;
  category: string;
  chapter: string | null;
  topic: string | null;
  section: string | null;
  pageNumber: number | null;
  sourceDocument: string;
  sourceIdentifier: string;
  score: number;
  snippet: string;
  relevantPassage: string;
  citationLabel: string;
}

export function buildVerifiableCitations(
  hits: SearchResultItem[],
  maxCitations = 6
): {
  citations: VerifiableCitation[];
  referencesMarkdown: string;
  hasReliableSources: boolean;
  noReliableSourceNotice?: string;
} {
  if (!hits || hits.length === 0) {
    return {
      citations: [],
      referencesMarkdown: '',
      hasReliableSources: false,
      noReliableSourceNotice:
        'No matching source document in the verified CodeAssess Knowledge Base met the relevance threshold for this query.',
    };
  }

  const selected = hits.slice(0, maxCitations);
  const citations: VerifiableCitation[] = selected.map((h, idx) => {
    const chapter = h.chapter || null;
    const section = h.subtopic || h.topic || null;
    const sourceIdentifier = h.sourceDocument || h.title;
    const passage = (h.snippet || h.content.slice(0, 260)).trim();

    const locParts = [
      chapter && chapter !== h.title ? `Ch. ${chapter}` : null,
      section ? `Sec. ${section}` : null,
      h.pageNumber ? `Page ${h.pageNumber}` : null,
    ].filter(Boolean);

    const citationLabel = `[Source ${idx + 1}] ${h.title}${locParts.length > 0 ? ` (${locParts.join(' · ')})` : ''}`;

    return {
      chunkId: h.chunkId,
      documentId: h.documentId,
      title: h.title,
      category: h.category,
      chapter,
      topic: h.topic || null,
      section,
      pageNumber: h.pageNumber ?? null,
      sourceDocument: h.sourceDocument,
      sourceIdentifier,
      score: Number((h.score || 0).toFixed(3)),
      snippet: passage,
      relevantPassage: passage,
      citationLabel,
    };
  });

  const referencesMarkdown = [
    `#### Verified References`,
    ...citations.map(
      (c) => `- **${c.citationLabel}** *(relevance ${Math.round(c.score * 100)}%)*`
    ),
  ].join('\n');

  return {
    citations,
    referencesMarkdown,
    hasReliableSources: citations.length > 0,
  };
}
