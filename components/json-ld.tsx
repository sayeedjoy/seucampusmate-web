import type { FaqItem } from '@/lib/faqs';
import type { PageMetadataKey } from '@/lib/metadata';
import {
  getBreadcrumbStructuredData,
  getFaqStructuredData,
  getWebToolStructuredData,
} from '@/lib/structured-data';

export function JsonLd({ nodes }: { nodes: Array<Record<string, unknown>> }) {
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes });
  return (
    <script
      type="application/ld+json"
      // Escaping "<" keeps text in the data from closing the script tag.
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, '\\u003c') }}
    />
  );
}

/** Structured data for a page with a working browser tool. */
export function ToolJsonLd({ page, faq }: { page: PageMetadataKey; faq?: readonly FaqItem[] }) {
  return (
    <JsonLd
      nodes={[
        getWebToolStructuredData(page),
        getBreadcrumbStructuredData(page),
        ...(faq ? [getFaqStructuredData(faq)] : []),
      ]}
    />
  );
}
