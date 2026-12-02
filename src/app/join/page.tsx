import type { Metadata } from "next";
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

export default function JoinPage() {
  return (
    <section className="py-10 md:py-16">
      <Container>
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 max-w-3xl">
            <Tag color="yellow">Your next step starts here</Tag>
            <h1 className="mt-4 text-h1 font-bold tracking-tight text-ink">Find your place at SES.</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
              Have an idea, a skill you want to develop, or simply the curiosity to try something new? Tell us a little about yourself.
            </p>
          </div>
          <Card color="paper" padding="lg" className="min-w-0">
            <JoinApplicationForm />
          </Card>
        </div>
      </Container>
    </section>
  );
}
