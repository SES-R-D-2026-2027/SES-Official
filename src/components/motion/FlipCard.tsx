"use client";

import { RotateCw } from "lucide-react";
import { m } from "motion/react";
import { useState, type MouseEvent, type ReactNode } from "react";
import { spring } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

export interface FlipCardProps {
  front: ReactNode;
  back: ReactNode;
  label: string;
  className?: string;
  disabled?: boolean;
}

/** Two-sided card with a contained, keyboard-accessible flip control. */
export function FlipCard({ front, back, label, className, disabled }: FlipCardProps) {
  const [flipped, setFlipped] = useState(false);

  if (disabled) {
    return <div className={cn("grid gap-4", className)}>{front}{back}</div>;
  }

  function onCardClick(event: MouseEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("a, button, input, select, textarea")) return;
    setFlipped((value) => !value);
  }

  return (
    <div className={cn("relative h-full perspective-distant", className)} onClick={onCardClick}>
      <m.div
        className="grid h-full cursor-pointer transform-3d"
        initial={false}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={spring.soft}
      >
        <div className="col-start-1 row-start-1 h-full backface-hidden" aria-hidden={flipped} inert={flipped}>
          {front}
        </div>
        <div className="col-start-1 row-start-1 h-full rotate-y-180 backface-hidden" aria-hidden={!flipped} inert={!flipped}>
          {back}
        </div>
      </m.div>
      <button
        type="button"
        aria-label={`${flipped ? "Show front of" : "Flip"} ${label} card`}
        aria-pressed={flipped}
        onClick={() => setFlipped((value) => !value)}
        className="absolute right-4 top-4 z-20 inline-flex size-9 items-center justify-center rounded-full border-2 border-ink bg-surface text-ink shadow-brut-sm transition-transform hover:-translate-y-0.5 focus-ring"
      >
        <RotateCw aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
