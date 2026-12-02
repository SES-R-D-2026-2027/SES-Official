"use client";

import { BookOpenCheck, GraduationCap, Quote } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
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

function DetailPanel({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-xl border-2 border-ink bg-surface p-3 text-ink shadow-brut-sm sm:p-4 ${className}`}>
      <h3 className="mb-2 font-mono text-[10px] font-black uppercase tracking-wider sm:text-[11px]">{title}</h3>
      {children}
    </section>
  );
}

export function MentorProfileCard({ mentor, index = 0 }: { mentor: MainMentor; index?: number }) {
  const [flipped, setFlipped] = useState(false);
  const cardRef = useRef<HTMLElement | null>(null);
  const hasEnteredViewport = useRef(false);
  const specializations = mentor.specializations ?? [];
  const courses = mentor.courseSubjects ?? [];
  const guidance = mentor.guidanceAreas ?? [];
  const researchInterests = mentor.researchInterests ?? [];
  const profileHighlights = mentor.profileHighlights ?? [];
  const color = mentor.color || "bg-paper";
  const publicLinks: MentorLink = {
    email: mentor.links?.email,
    linkedin: mentor.links?.linkedin,
    github: mentor.links?.github,
    website: mentor.links?.website,
  };
  const hasBackDetails = specializations.length > 0 || researchInterests.length > 0 || courses.length > 0 || profileHighlights.length > 0 || Boolean(mentor.message?.trim()) || Boolean(publicLinks.email || publicLinks.linkedin || publicLinks.github || publicLinks.website);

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
        className="relative h-[39rem] w-full transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] [transform-style:preserve-3d] motion-reduce:transition-none sm:h-[35rem] lg:h-[33rem]"
        style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
      >
        <section
          aria-label={`${mentor.name} profile`}
          aria-hidden={flipped}
          inert={flipped}
          className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl border-2 border-ink bg-card text-ink shadow-brut-lg [backface-visibility:hidden]"
        >
          <header className={`${color} flex items-center justify-between gap-3 border-b-2 border-ink px-5 py-3 text-ink`}>
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-yellow text-link shadow-brut-sm"><GraduationCap aria-hidden="true" className="size-5" /></span>
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-black uppercase tracking-wider">SES Faculty Mentor</p>
                <p className="mt-0.5 font-mono text-[9px] font-bold uppercase tracking-widest">Profile {String(index + 1).padStart(2, "0")}</p>
              </div>
            </div>
            <FlipButton flipped={false} onClick={() => setFlipped(true)} />
          </header>

          <div className="grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] gap-4 overflow-hidden p-4 sm:gap-5 sm:p-6 md:grid-cols-[12rem_minmax(0,1fr)] md:grid-rows-1 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-7 lg:p-7">
            <div className="mx-auto w-full max-w-[11rem] md:mx-0 md:max-w-none">
              <div className="relative">
                <div className={`${color} absolute -bottom-2 -right-2 h-full w-full rounded-xl border-2 border-ink`} aria-hidden="true" />
                <Avatar name={mentor.name} photo={mentor.photo} color={color} className="relative aspect-square w-full rounded-xl border-2 border-ink bg-surface" />
              </div>
            </div>

            <div className="flex min-h-0 min-w-0 flex-col overflow-hidden">
              <div className="flex flex-wrap gap-2">
                <span className={`${color} rounded-md border border-ink px-2.5 py-1 font-mono text-[10px] font-black uppercase text-ink`}>{mentor.role}</span>
                <span className="rounded-md border border-ink bg-surface px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-ink">{mentor.department}</span>
              </div>
              <h2 className="mt-2 text-2xl font-black tracking-tight text-ink sm:text-3xl">{mentor.name}</h2>

              {mentor.profileSummary?.trim() && (
                <section className="mt-3 rounded-xl border-2 border-ink bg-surface p-3 shadow-brut-sm sm:p-4">
                  <h3 className="font-mono text-[10px] font-black uppercase tracking-wider text-ink">How they support SES</h3>
                  <p className="mt-1.5 line-clamp-3 text-xs font-medium leading-relaxed text-ink sm:text-sm">{mentor.profileSummary}</p>
                </section>
              )}

              {specializations.length > 0 && (
                <section className="mt-3 min-w-0">
                  <h3 className="flex items-center gap-2 font-mono text-[10px] font-black uppercase tracking-wider text-ink">
                    <GraduationCap aria-hidden="true" className="size-4 text-link" /> Mentorship focus
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {specializations.slice(0, 3).map((item) => (
                      <span key={item} className="rounded-full border border-ink/40 bg-purple px-2.5 py-1 text-[10px] font-semibold leading-snug text-ink sm:text-xs">{item}</span>
                    ))}
                  </div>
                </section>
              )}

              {guidance.length > 0 && (
                <section className="mt-3 min-w-0">
                  <h3 className="flex items-center gap-2 font-mono text-[10px] font-black uppercase tracking-wider text-ink"><BookOpenCheck aria-hidden="true" className="size-4 text-link" /> Areas of guidance</h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {guidance.map((item) => <span key={item} className="rounded-full border border-ink/40 bg-surface px-2.5 py-1 text-[10px] font-semibold leading-snug text-ink sm:text-xs">{item}</span>)}
                  </div>
                </section>
              )}

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-ink/25 pt-3">
                <ContactLinks name={mentor.name} links={publicLinks} />
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink">{hasBackDetails ? "More background & links" : "Mentor profile"}</span>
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
              <p className="font-mono text-[11px] font-black uppercase tracking-wider">Background &amp; ways to connect</p>
              <p className="mt-0.5 truncate font-mono text-[10px] font-bold uppercase tracking-wider">{mentor.name}</p>
            </div>
            <FlipButton flipped onClick={() => setFlipped(false)} />
          </header>

          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden p-3 text-ink sm:gap-4 sm:p-5">
            <div className="grid min-h-0 grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
              {(specializations.length > 0 || researchInterests.length > 0) && (
                <DetailPanel title="Specializations & research">
                  {specializations.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {specializations.map((item) => <span key={item} className="rounded-full border border-ink/35 bg-card px-2.5 py-1 text-[10px] font-semibold leading-snug text-ink sm:text-xs">{item}</span>)}
                    </div>
                  )}
                  {researchInterests.length > 0 && (
                    <div className={`${specializations.length ? "mt-2.5 border-t border-ink/20 pt-2.5" : ""} flex flex-wrap gap-1.5`}>
                      {researchInterests.map((item) => <span key={item} className="rounded-full border border-ink/35 bg-card px-2.5 py-1 text-[10px] font-semibold leading-snug text-ink sm:text-xs">{item}</span>)}
                    </div>
                  )}
                </DetailPanel>
              )}

              {courses.length > 0 && (
                <DetailPanel title="Courses & subjects">
                  <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[10px] leading-snug text-ink sm:text-[11px]">
                    {courses.map((course) => <li key={course} className="min-w-0 break-words border-b border-ink/15 pb-1">{course}</li>)}
                  </ul>
                </DetailPanel>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              {profileHighlights.length > 0 && (
                <DetailPanel title="Selected highlights">
                  <ul className="grid grid-cols-2 gap-2">
                    {profileHighlights.map((item) => <li key={item} className="rounded-lg border border-ink/25 bg-card p-2 text-[10px] font-semibold leading-snug text-ink sm:text-xs">{item}</li>)}
                  </ul>
                </DetailPanel>
              )}

              {mentor.message?.trim() && (
                <blockquote className="rounded-xl border-2 border-ink bg-surface p-3 text-ink shadow-brut-sm sm:p-4">
                  <Quote aria-hidden="true" className="size-4 text-ink" />
                  <p className="mt-1.5 text-xs font-semibold leading-relaxed sm:text-sm">“{mentor.message}”</p>
                </blockquote>
              )}
            </div>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-ink/25 pt-3">
              <div className="min-w-0">
                <h3 className="mb-2 font-mono text-[10px] font-black uppercase tracking-wider text-ink">Quick contact</h3>
                {publicLinks.email || publicLinks.linkedin || publicLinks.github || publicLinks.website ? (
                  <ContactLinks name={mentor.name} links={publicLinks} />
                ) : <p className="text-xs font-medium text-ink">No public contact links provided.</p>}
              </div>
              <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-ink">Use the flip control to return</span>
            </div>
          </div>
        </section>
      </div>
      <span className="sr-only">Use the flip control to reveal supporting details and public links. A flipped profile returns to its front when scrolled out of view.</span>
    </article>
  );
}

export default MentorProfileCard;
