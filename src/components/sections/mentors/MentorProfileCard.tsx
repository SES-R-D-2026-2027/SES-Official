"use client";

import { Mail, BookOpen, Quote, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "./Avatar";
import { ContactLinks } from "./ContactLinks";
import type { MainMentor, MentorLink } from "@/types/mentors";

function FlipButton({ flipped, onClick }: { flipped: boolean; onClick: () => void }) {
  const label = flipped ? "Return to mentor profile" : "View mentor links and details";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={flipped}
      title={label}
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-surface text-ink shadow-brut-sm transition-transform hover:-translate-y-0.5 hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 7h12l-3-3" /><path d="m19 7-3 3" /><path d="M17 17H5l3 3" /><path d="m5 17 3-3" />
      </svg>
    </button>
  );
}

function EmailButton({ name, email }: { name: string; email?: string }) {
  if (!email) return null;
  return (
    <a href={`mailto:${email}`} aria-label={`Email ${name}`} className="inline-flex min-h-10 items-center gap-2 rounded-lg border-2 border-ink bg-surface px-4 py-2 font-mono text-[11px] font-black uppercase text-ink transition-transform hover:-translate-y-0.5 hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
      <Mail aria-hidden="true" className="size-4" /> Email
    </a>
  );
}

export function MentorProfileCard({ mentor, index = 0 }: { mentor: MainMentor; index?: number }) {
  const [flipped, setFlipped] = useState(false);
  const cardRef = useRef<HTMLElement | null>(null);
  const hasEnteredViewport = useRef(false);
  const specializations = mentor.specializations ?? [];
  const courses = mentor.courseSubjects ?? [];
  const guidance = mentor.guidanceAreas ?? [];
  const color = mentor.color || "bg-paper";
  const publicLinks: MentorLink = {
    email: mentor.links?.email,
    linkedin: mentor.links?.linkedin,
    github: mentor.links?.github,
    website: mentor.links?.website,
  };
  const researchInterests = mentor.researchInterests ?? [];
  const profileHighlights = mentor.profileHighlights ?? [];
  const frontSpecializations = specializations.slice(0, 3);
  const frontResearchInterests = researchInterests.slice(0, Math.max(0, 4 - frontSpecializations.length));
  const backSpecializations = specializations.slice(frontSpecializations.length);
  const backResearchInterests = researchInterests.slice(frontResearchInterests.length);
  const frontExpertise = [...frontSpecializations, ...frontResearchInterests];
  const hasBackDetails = specializations.length > 0 || researchInterests.length > 0 || courses.length > 0 || Boolean(publicLinks.email || publicLinks.linkedin || publicLinks.github || publicLinks.website);

  useEffect(() => {
    const element = cardRef.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        hasEnteredViewport.current = true;
      } else if (hasEnteredViewport.current) {
        setFlipped(false);
      }
    }, { threshold: 0.05 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <article ref={cardRef} className="group/mentor relative w-full" style={{ perspective: "1600px" }}>
      <div
        className="relative min-h-[48rem] w-full transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] [transform-style:preserve-3d] motion-reduce:transition-none sm:min-h-[44rem] lg:min-h-[41rem]"
        style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
      >
        <section
          aria-label={`${mentor.name} profile`}
          aria-hidden={flipped}
          inert={flipped}
          className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl border-2 border-ink bg-card text-ink shadow-brut-lg [backface-visibility:hidden]"
        >
          <header className={`${color} flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink px-5 py-3 text-ink`}>
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-surface text-ink"><Sparkles aria-hidden="true" className="size-4" /></span>
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-black uppercase tracking-wider">SES Faculty Mentor</p>
                <p className="mt-0.5 font-mono text-[9px] font-bold uppercase tracking-widest">Profile {String(index + 1).padStart(2, "0")}</p>
              </div>
            </div>
            <FlipButton flipped={false} onClick={() => setFlipped(true)} />
          </header>

          <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto p-5 sm:p-7 md:grid-cols-[13rem_minmax(0,1fr)] md:items-start lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-7 lg:p-8">
            <div className="mx-auto w-full max-w-[13rem] md:mx-0 md:max-w-none">
              <div className="relative">
                <div className={`${color} absolute -bottom-2 -right-2 h-full w-full rounded-xl border-2 border-ink`} aria-hidden="true" />
                <Avatar name={mentor.name} photo={mentor.photo} color={color} className="relative aspect-square w-full rounded-xl border-2 border-ink bg-surface" />
              </div>
            </div>

            <div className="flex min-w-0 flex-col">
              <div className="flex flex-wrap gap-2 pr-12">
                <span className={`${color} rounded-md border border-ink px-2.5 py-1 font-mono text-[10px] font-black uppercase text-ink`}>{mentor.role}</span>
                <span className="rounded-md border border-ink bg-surface px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-ink">{mentor.department}</span>
              </div>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-ink sm:text-4xl">{mentor.name}</h2>

              {mentor.profileSummary?.trim() && (
                <section className="mt-4 rounded-xl border-2 border-ink bg-surface p-4 shadow-brut-sm">
                  <h3 className="font-mono text-[10px] font-black uppercase tracking-wider text-ink">About the mentor</h3>
                  <p className="mt-2 line-clamp-4 text-sm font-medium leading-relaxed text-ink">{mentor.profileSummary}</p>
                </section>
              )}

              {profileHighlights.length > 0 && (
                <section className="mt-4">
                  <h3 className="font-mono text-[10px] font-black uppercase tracking-wider text-ink">Selected highlights</h3>
                  <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                    {profileHighlights.slice(0, 2).map((item) => (
                      <li key={item} className="rounded-lg border border-ink/30 bg-surface/80 p-3 text-xs font-semibold leading-relaxed text-ink">{item}</li>
                    ))}
                  </ul>
                </section>
              )}

              {frontExpertise.length > 0 && (
                <section className="mt-4">
                  <h3 className="font-mono text-[10px] font-black uppercase tracking-wider text-ink">Areas of expertise</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {frontExpertise.map((item) => (
                      <span key={item} className="rounded-full border border-ink/40 bg-surface px-3 py-1.5 text-xs font-semibold leading-snug text-ink">{item}</span>
                    ))}
                  </div>
                </section>
              )}

              {guidance.length > 0 && (
                <div className="mt-4">
                  <h3 className="flex items-center gap-2 font-mono text-[10px] font-black uppercase tracking-wider text-ink"><Sparkles aria-hidden="true" className="size-4" /> Areas of guidance</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {guidance.map((item) => <span key={item} className="rounded-full border border-ink/40 bg-surface px-3 py-1.5 text-xs font-semibold leading-snug text-ink">{item}</span>)}
                  </div>
                </div>
              )}

              {mentor.message?.trim() && (
                <blockquote className="mt-4 rounded-xl border-2 border-ink bg-surface p-4 text-ink shadow-brut-sm">
                  <Quote aria-hidden="true" className="size-4 text-ink" />
                  <p className="mt-1 text-sm font-semibold leading-relaxed">“{mentor.message}”</p>
                </blockquote>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ink/25 pt-3">
                <EmailButton name={mentor.name} email={mentor.links?.email} />
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink">{hasBackDetails ? "Flip for more details" : "Mentor profile"}</span>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-label={`${mentor.name} links and additional details`}
          aria-hidden={!flipped}
          inert={!flipped}
          className={`${color} absolute inset-0 flex flex-col overflow-hidden rounded-2xl border-2 border-ink text-ink shadow-brut-lg [backface-visibility:hidden]`}
          style={{ transform: "rotateY(180deg)" }}
        >
          <header className="flex items-center justify-between gap-3 border-b-2 border-ink bg-surface px-5 py-3 text-ink">
            <div className="min-w-0 pr-4">
              <p className="font-mono text-[11px] font-black uppercase tracking-wider">Profile details &amp; links</p>
              <p className="mt-0.5 truncate font-mono text-[10px] font-bold uppercase tracking-wider">{mentor.name}</p>
            </div>
            <FlipButton flipped onClick={() => setFlipped(false)} />
          </header>

          <div className={`${color} grid min-h-0 flex-1 content-start gap-4 overflow-y-auto p-4 text-ink sm:grid-cols-2 sm:p-5 lg:p-6`}>
            {backResearchInterests.length > 0 && (
              <section className="rounded-xl border-2 border-ink bg-surface p-4 shadow-brut-sm">
                <h3 className="font-mono text-xs font-black uppercase tracking-wider text-ink">More research interests</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {backResearchInterests.map((item) => <span key={item} className="rounded-full border border-ink/35 bg-card px-3 py-1.5 text-xs font-bold text-ink">{item}</span>)}
                </div>
              </section>
            )}

            {backSpecializations.length > 0 && (
              <section className="rounded-xl border-2 border-ink bg-surface p-4 shadow-brut-sm">
                <h3 className="font-mono text-xs font-black uppercase tracking-wider text-ink">Additional specialization</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {backSpecializations.map((item) => <span key={item} className="rounded-full border border-ink/40 bg-surface px-3 py-1.5 text-xs font-semibold text-ink">{item}</span>)}
                </div>
              </section>
            )}

            {courses.length > 0 && (
              <section className="rounded-xl border-2 border-ink bg-surface p-4 shadow-brut-sm sm:col-span-2">
                <h3 className="flex items-center gap-2 font-mono text-xs font-black uppercase tracking-wider text-ink"><BookOpen aria-hidden="true" className="size-4" /> Courses &amp; subjects</h3>
                <ul className="mt-3 grid gap-x-5 gap-y-2 text-sm leading-relaxed text-ink sm:grid-cols-2 lg:grid-cols-3">
                  {courses.map((course) => <li key={course} className="border-b border-ink/15 pb-1">{course}</li>)}
                </ul>
              </section>
            )}

            <section className="rounded-xl border-2 border-ink bg-surface p-4 shadow-brut-sm sm:col-span-2">
              <h3 className="mb-3 font-mono text-xs font-black uppercase tracking-wider text-ink">Connect with {mentor.name.split(" ")[0]}</h3>
              {publicLinks.email || publicLinks.linkedin || publicLinks.github || publicLinks.website ? (
                <ContactLinks name={mentor.name} links={publicLinks} />
              ) : <p className="text-sm font-medium leading-relaxed text-muted">No additional public contact links have been provided.</p>}
            </section>
          </div>
        </section>
      </div>
      <span className="sr-only">Use the flip control to reveal additional profile information and public links. A flipped profile returns to its front when scrolled out of view.</span>
    </article>
  );
}

export default MentorProfileCard;
