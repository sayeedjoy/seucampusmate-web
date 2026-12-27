import Image from 'next/image';
import { getContributors } from '@/lib/github';
import { siteConfig } from '@/site.config';

const MAX_SHOWN = 6;
const REPO_URL = siteConfig.social.github;
const REPO = new URL(REPO_URL).pathname.slice(1);

/** Thank-you badge for everyone who has committed to the repo. Renders nothing if GitHub is unavailable. */
export async function Contributors() {
  const all = await getContributors(REPO).catch(() => []);
  const people = all.filter((c) => !c.login.endsWith('[bot]'));
  if (people.length === 0) return null;

  return (
    <div className="flex max-w-full items-center gap-3 rounded-full border border-white/12 bg-white/6 py-2 pl-2 pr-5">
      <ul aria-label="Contributors on GitHub" className="flex shrink-0 -space-x-2.5">
        {people.slice(0, MAX_SHOWN).map((person) => (
          <li
            key={person.id}
            className="relative transition-transform duration-200 ease-out focus-within:z-10 hover:z-10 motion-safe:hover:-translate-y-1"
          >
            <a
              href={person.html_url}
              target="_blank"
              rel="noopener noreferrer"
              title={person.login}
              className="block rounded-full outline-offset-2 focus-visible:outline-2 focus-visible:outline-mint"
            >
              <Image
                src={person.avatar_url}
                alt={person.login}
                width={36}
                height={36}
                className="size-9 rounded-full bg-ink object-cover ring-2 ring-ink"
              />
            </a>
          </li>
        ))}
      </ul>
      <a
        href={`${REPO_URL}/graphs/contributors`}
        target="_blank"
        rel="noopener noreferrer"
        className="group min-w-0 rounded text-[13px] leading-snug text-white/60 outline-offset-3 focus-visible:outline-2 focus-visible:outline-mint"
      >
        <b className="block text-[14px] font-semibold tracking-[-0.01em] text-white transition-colors group-hover:text-mint">
          Thank you, devs
        </b>
        {people.length} {people.length === 1 ? 'contributor' : 'contributors'}
      </a>
    </div>
  );
}
