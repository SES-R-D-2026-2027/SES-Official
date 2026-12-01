import type { Metadata } from "next";
import { ArrowUpRight, ClipboardCheck, Mail, Send, Users } from "lucide-react";
import { GitHubMark } from "@/components/ui/BrandMarks";
import { JoinApplicationForm } from "@/components/sections/join/JoinApplicationForm";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Tag } from "@/components/ui/Tag";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Join the SES community",
  description: "Introduce yourself and tell the Software Engineering Society at FAST-NUCES Islamabad where you would like to contribute.",
  path: "/join",
});

const applicationSteps = [
  { title: "Submit", description: "Share your details and areas of interest.", Icon: Send },
  { title: "Review", description: "The SES team reviews applications internally.", Icon: ClipboardCheck },
  { title: "Connect", description: "Selected applicants are contacted about team placement.", Icon: Users },
];

export default function JoinPage() {
  return (
    <section className="py-10 md:py-16">
      <Container>
        <div className="mx-auto max-w-5xl">
          <div className="mb-8 max-w-3xl">
            <Tag color="yellow">Your next step starts here</Tag>
            <h1 className="mt-4 text-h1 font-bold tracking-tight text-ink">Find your place at SES.</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
              Have an idea, a skill you want to develop, or simply the curiosity to try something new? Tell us a little about yourself.
            </p>
          </div>

          <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.72fr)]">
            <Card color="paper" padding="lg" className="min-w-0">
              <JoinApplicationForm />
            </Card>

            <aside className="flex h-full min-h-full flex-col gap-4">
              <Card color="blue" padding="lg" className="flex-1">
                <span className="mb-4 grid size-12 place-items-center rounded-brutal border-brutal bg-surface text-link">
                  <Users aria-hidden="true" className="size-6" />
                </span>
                <h2 className="font-display text-xl font-bold">There is room to learn and contribute.</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  SES brings students together around software, research, creative work, events, and shared campus experiences.
                </p>
                <a
                  href="https://github.com/software-engineering-society"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 rounded-brutal-sm border-brutal bg-white px-3 py-2 text-sm font-bold text-ink transition-colors hover:bg-yellow"
                >
                  <GitHubMark aria-hidden="true" className="size-5" />
                  Explore SES on GitHub
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </a>
              </Card>

              <Card color="mint" padding="lg" className="flex-1">
                <div className="flex items-center gap-2 font-display font-bold">
                  <ClipboardCheck aria-hidden="true" className="size-5" />
                  What happens next?
                </div>
                <ol className="mt-4 space-y-4">
                  {applicationSteps.map(({ title, description, Icon }, index) => (
                    <li key={title} className="flex items-start gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg border-2 border-ink bg-white font-mono text-xs font-black">
                        <Icon aria-hidden="true" className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold">{String(index + 1).padStart(2, "0")} · {title}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-ink/75">{description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <p className="mt-5 border-t border-ink/20 pt-4 text-xs leading-relaxed text-ink/75">
                  Applicant records remain private. Only selected members are added to the public team directory.
                </p>
                <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">
                  <Mail aria-hidden="true" className="size-4" />
                  Questions? Email SES
                  <a className="inline-flex items-center gap-1 underline underline-offset-4" href="mailto:ses.isb@nu.edu.pk">
                    Contact us <ArrowUpRight aria-hidden="true" className="size-4" />
                  </a>
                </p>
              </Card>
            </aside>
          </div>
        </div>
      </Container>
    </section>
  );
}
