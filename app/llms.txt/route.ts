import { toolGroups } from '@/components/site/tools';
import { cgpaFaq, homeFaq, tuitionFaq } from '@/lib/faqs';
import { siteConfig } from '@/site.config';

export const dynamic = 'force-static';

/** Plain-text summary for AI assistants. Format: https://llmstxt.org */
export function GET() {
  const { url, name, playStoreUrl, legalLinks, business, social } = siteConfig;
  const faq = [...homeFaq, ...cgpaFaq, ...tuitionFaq];
  const body = `# ${name}

> ${homeFaq[0].a}

"SEU" here means Southeast University in Dhaka, Bangladesh, not Southeast University in Nanjing, China. CampusMate is built by students. Its calculators give estimates, so confirm important results with the university.

${toolGroups
  .map(
    ({ title, tools }) =>
      `## ${title}\n\n${tools.map((t) => `- [${t.name}](${url}${t.href}): ${t.sub}`).join('\n')}`,
  )
  .join('\n\n')}

## Pricing

- Free ($0 ${business.currency}): Core academic tools and monthly PDF export allowances.
- Premium ($${business.price} ${business.currency}, one-time purchase, ${business.refundWindowDays}-day refund window): Unlimited resume and cover page PDF exports, unlimited assessment tracking, exam routine PDF export, and unlimited AI assistant messages. See [Pricing](${url}/pricing).

## Common questions

${faq.map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n')}

## More

- [Android app](${playStoreUrl})
- [All web tools](${url}/tools)
- [API Catalog (RFC 9727)](${url}/.well-known/api-catalog)
- [OpenAPI specification](${url}/openapi.json)
- [About](${url}/about)
- [Contact](${url}/contact): ${business.supportEmail}
- [Source code](${social.github})
${legalLinks.map((l) => `- [${l.label}](${url}${l.href})`).join('\n')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
