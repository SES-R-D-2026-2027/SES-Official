import Link from 'next/link';
import { ArrowUpRight, GraduationCap } from 'lucide-react';
import { MentorProfileCard } from './MentorProfileCard';
import type { MainMentor, MinorMentor } from '@/types/mentors';

export interface MentorsExplorerProps {
  mainMentors?: MainMentor[];
  minorMentors?: MinorMentor[];
}

export function MentorsExplorer({ mainMentors = [] }: MentorsExplorerProps) {
  return (
    <div className="pb-16">
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="font-mono text-xs font-bold uppercase text-ink/65">
          <Link href="/" className="hover:underline">Home</Link>
          <span className="mx-2">/</span>
          <span aria-current="page" className="text-ink">Mentors</span>
        </nav>

        <div className="mt-6 flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl border-2 border-ink bg-yellow shadow-brut-sm">
            <GraduationCap aria-hidden="true" className="size-6" />
          </span>
          <p className="font-mono text-xs font-black uppercase tracking-wider text-ink/65">Faculty guidance · Software Engineering</p>
        </div>

        <h1 className="mt-5 text-4xl font-black tracking-tight text-ink sm:text-5xl lg:text-6xl">Meet our mentors.</h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink/75 sm:text-lg">
          Faculty mentors share their experience and help SES members explore software engineering, research and professional growth.
        </p>
      </section>

      <section aria-label="SES mentors" className="mx-auto flex max-w-7xl flex-col gap-7 px-4 sm:px-6 lg:px-8">
        {mainMentors.map((mentor, index) => (
          <MentorProfileCard key={mentor.id} mentor={mentor} index={index} />
        ))}
        {mainMentors.length === 0 && (
          <p className="rounded-xl border-2 border-ink bg-card p-6 font-semibold text-ink">Mentor profiles are being prepared.</p>
        )}
      </section>

      <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border-2 border-ink bg-purple p-6 shadow-brut-lg sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-2xl font-black text-ink sm:text-3xl">Learn, build and grow with SES.</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/80 sm:text-base">Explore opportunities to contribute to projects, research and the wider student community.</p>
          </div>
          <Link href="/join/" className="brut-sm inline-flex shrink-0 items-center gap-2 rounded-lg border-2 border-ink bg-yellow px-5 py-3 font-mono text-xs font-black uppercase text-ink transition-transform hover:-translate-y-0.5">
            Join SES <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default MentorsExplorer;
