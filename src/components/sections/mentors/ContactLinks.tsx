import { ExternalLink, Globe, Mail } from 'lucide-react';
import { GitHubMark, LinkedInMark } from '@/components/ui/BrandMarks';
import type { MentorLink } from '@/types/mentors';

const entries = [
  { key: 'email', label: 'Email', Icon: Mail },
  { key: 'linkedin', label: 'LinkedIn', Icon: null },
  { key: 'github', label: 'GitHub', Icon: null },
  { key: 'website', label: 'University profile', Icon: Globe },
] as const;

export function ContactLinks({ name, links = {} }: { name: string; links?: MentorLink }) {
  const available = entries.filter(({ key }) => Boolean(links[key]));
  if (!available.length) return null;

  return (
    <ul className="flex flex-wrap gap-2">
      {available.map(({ key, label, Icon }) => {
        const value = links[key];
        if (!value) return null;
        const isEmail = key === 'email';
        return (
          <li key={key}>
            <a
              href={isEmail ? `mailto:${value}` : value}
              {...(isEmail ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
              aria-label={`${label} for ${name}`}
              className="brut-sm inline-flex items-center gap-2 rounded-md border-2 border-ink bg-white px-3 py-2 font-mono text-[11px] font-bold uppercase text-ink transition-colors hover:bg-yellow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {key === 'github' ? (
                <GitHubMark aria-hidden="true" className="size-4" />
              ) : key === 'linkedin' ? (
                <LinkedInMark aria-hidden="true" className="size-4" />
              ) : Icon ? (
                <Icon aria-hidden="true" className="size-4" />
              ) : null}
              {label}
              {!isEmail && <ExternalLink aria-hidden="true" className="size-3 opacity-60" />}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export default ContactLinks;
