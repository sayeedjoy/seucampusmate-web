import { toolGroups } from '@/components/site/tools';
import { cgpaFaq, homeFaq, pricingFaq, tuitionFaq } from '@/lib/faqs';
import { pageMetadata } from '@/lib/metadata';
import { FEATURES, PREMIUM_BENEFITS } from '@/lib/premium/tiers';
import { siteConfig } from '@/site.config';

const { url, name, description, playStoreUrl, business, social, legalLinks } = siteConfig;

function formatToolsSection(): string {
  return toolGroups
    .map(
      ({ title, tools }) =>
        `## ${title}\n\n${tools.map((t) => `- [${t.name}](${url}${t.href}): ${t.sub}`).join('\n')}`,
    )
    .join('\n\n');
}

function formatFaqSection(title: string, items: ReadonlyArray<{ q: string; a: string }>): string {
  return `## ${title}\n\n${items.map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n')}`;
}

export function renderMarkdownForPath(rawPath: string): string {
  const path = rawPath === '/' ? '/' : rawPath.replace(/\/+$/, '') || '/';

  if (path === '/pricing') {
    const featureRows = Object.values(FEATURES)
      .map((f) => {
        const freeDesc =
          f.rule.kind === 'premiumOnly'
            ? 'Premium only'
            : f.rule.kind === 'monthlyLimit'
              ? `${f.rule.freeLimit} per month`
              : `Up to ${f.rule.freeCap} items`;
        return `| ${f.label} | ${freeDesc} | ${f.premiumBenefit} |`;
      })
      .join('\n');

    return `# ${name} Pricing

> Simple pricing for Southeast University students. Start free and upgrade once for unlimited exports and tools, with no subscription.

Canonical URL: ${url}/pricing

## Plans

### Free - $0 ${business.currency}
- Core academic tools (CGPA calculator, tuition calculator, exam routine, academic calendar, bus map, course catalog, curriculum, blood donors, CP leaderboard).
- Free monthly allowances for PDF exports and assessment tracking.

### Premium - $${business.price} ${business.currency} (One-time purchase)
- Pay once for lifetime access, no recurring subscription.
- ${business.refundWindowDays}-day refund window ([Refund Policy](${url}/refund-policy)).
${PREMIUM_BENEFITS.map((b) => `- ${b}`).join('\n')}

## Feature Comparison

| Feature | Free | Premium |
| --- | --- | --- |
${featureRows}

${formatFaqSection('Billing questions', pricingFaq)}
`;
  }

  if (path === '/tools') {
    return `# ${name} Web Tools

> Browser-based academic tools for Southeast University (Dhaka, Bangladesh). Most work without an account.

Canonical URL: ${url}/tools

${formatToolsSection()}

${formatFaqSection('Calculator FAQs', [...cgpaFaq, ...tuitionFaq])}
`;
  }

  if (path === '/about') {
    return `# About ${name}

> ${description}

Canonical URL: ${url}/about

- University: Southeast University (SEU), Dhaka, Bangladesh
- Android app: ${playStoreUrl}
- Source code: ${social.github}
- Support email: ${business.supportEmail}
`;
  }

  if (path === '/contact') {
    return `# Contact ${name}

> Questions, bug reports, or ideas for Southeast University CampusMate.

Canonical URL: ${url}/contact

- Support email: ${business.supportEmail}
- GitHub repository: ${social.github}
- Android app: ${playStoreUrl}
`;
  }

  // Match any known route from pageMetadata
  const metaEntry = Object.values(pageMetadata).find((entry) => entry.path === path);
  if (metaEntry && path !== '/') {
    return `# ${metaEntry.title} | ${name}

> ${metaEntry.description}

Canonical URL: ${url}${metaEntry.path}

## Related Links

- [Home](${url}/)
- [All web tools](${url}/tools)
- [Pricing](${url}/pricing)
- [Site summary for AI assistants](${url}/llms.txt)
`;
  }

  // Default: homepage (/)
  return `# ${name}

> ${homeFaq[0].a}

Canonical URL: ${url}/

"SEU" refers to Southeast University in Dhaka, Bangladesh. CampusMate is built by students; calculator outputs are estimates and should be confirmed with the university.

${formatToolsSection()}

## Pricing

- **Free ($0 ${business.currency}):** Core tools and monthly PDF export allowances.
- **Premium ($${business.price} ${business.currency}, one-time):** Unlimited PDF exports, unlimited assessment tracking, and unlimited AI assistant messages ([View pricing](${url}/pricing)).

${formatFaqSection('Frequently asked questions', homeFaq)}

## Links

- [Android app on Google Play](${playStoreUrl})
- [All web tools](${url}/tools)
- [Pricing](${url}/pricing)
- [About](${url}/about)
- [Contact](${url}/contact): ${business.supportEmail}
- [Source code](${social.github})
- [API Catalog](${url}/.well-known/api-catalog)
- [OpenAPI Spec](${url}/openapi.json)
${legalLinks.map((l) => `- [${l.label}](${url}${l.href})`).join('\n')}
`;
}
