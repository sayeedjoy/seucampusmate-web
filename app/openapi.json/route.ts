import { siteConfig } from '@/site.config';

export const dynamic = 'force-static';

/** Machine-readable OpenAPI 3.1 description of CampusMate's public read-only APIs. */
export function GET() {
  const { url, name, description, business } = siteConfig;

  const spec = {
    openapi: '3.1.0',
    info: {
      title: `${name} Public API`,
      version: '1.0.0',
      description,
      contact: {
        name: business.legalName,
        email: business.supportEmail,
        url: `${url}/contact`,
      },
    },
    servers: [{ url, description: 'Production' }],
    paths: {
      '/api/mobile/health': {
        get: {
          operationId: 'getMobileApiHealth',
          summary: 'Service health and dataset metadata',
          responses: {
            '200': {
              description: 'Service is healthy',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'healthy' },
                      service: { type: 'string' },
                      version: { type: 'string' },
                      timestamp: { type: 'string', format: 'date-time' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/exams': {
        get: {
          operationId: 'listExams',
          summary: 'List Southeast University exam routine entries',
          responses: {
            '200': {
              description: 'Exam routine payload',
              content: { 'application/json': { schema: { type: 'object' } } },
            },
          },
        },
      },
      '/api/exams/course': {
        get: {
          operationId: 'getExamByCourse',
          summary: 'Look up exam schedule for a specific course code',
          parameters: [
            {
              name: 'code',
              in: 'query',
              required: true,
              schema: { type: 'string' },
              description: 'SEU course code (e.g. CSE161)',
            },
          ],
          responses: {
            '200': {
              description: 'Matching exam schedule entries',
              content: { 'application/json': { schema: { type: 'object' } } },
            },
          },
        },
      },
      '/api/cp/users': {
        get: {
          operationId: 'listCpLeaderboardUsers',
          summary: 'List SEU competitive programming leaderboard users',
          responses: {
            '200': {
              description: 'Leaderboard users sorted by Codeforces rating',
              content: { 'application/json': { schema: { type: 'object' } } },
            },
          },
        },
      },
      '/api/mobile/users': {
        get: {
          operationId: 'listMobileUsers',
          summary: 'List Codeforces profiles for mobile clients',
          responses: {
            '200': {
              description: 'Mobile leaderboard user list',
              content: { 'application/json': { schema: { type: 'object' } } },
            },
          },
        },
      },
      '/api/mobile/usernames': {
        get: {
          operationId: 'listMobileUsernames',
          summary: 'List tracked SEU Codeforces handles',
          responses: {
            '200': {
              description: 'Tracked handles list',
              content: { 'application/json': { schema: { type: 'object' } } },
            },
          },
        },
      },
      '/api/github/contributors': {
        get: {
          operationId: 'listContributors',
          summary: 'List open-source contributors for CampusMate',
          responses: {
            '200': {
              description: 'GitHub contributors array',
              content: { 'application/json': { schema: { type: 'array', items: { type: 'object' } } } },
            },
          },
        },
      },
      '/api/github/stars': {
        get: {
          operationId: 'getGithubStars',
          summary: 'Get GitHub repository star count',
          responses: {
            '200': {
              description: 'Repository star count',
              content: { 'application/json': { schema: { type: 'object' } } },
            },
          },
        },
      },
    },
  };

  return new Response(JSON.stringify(spec, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/openapi+json; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
