"use client";

import { useState } from "react";
import Link from "next/link";
import { tileColor } from "@/components/ui/variants";
import type { TileColor } from "@/types/content";
import { cn } from "@/lib/utils";

export interface DepartmentNode {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  color?: TileColor;
}

export interface DepartmentMapProps {
  departments: DepartmentNode[];
  centerLabel: string;
  className?: string;
}

const RADIUS = 39;

function position(index: number, count: number) {
  const angle = (-90 + (360 / count) * index) * (Math.PI / 180);
  // Normalize geometry before SSR so server/client markup uses identical values.
  // Without this, tiny floating-point serialization differences trigger hydration warnings.
  const normalize = (value: number) => Number(value.toFixed(3));
  return {
    x: normalize(50 + RADIUS * Math.cos(angle)),
    y: normalize(50 + RADIUS * Math.sin(angle)),
  };
}

function labelLines(name: string) {
  const separator = name.indexOf(" & ");
  if (separator < 0) return [name];
  return [`${name.slice(0, separator)} &`, name.slice(separator + 3)];
}

export function DepartmentMap({ departments, centerLabel, className }: DepartmentMapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const activeId = hoveredId ?? focusedId;
  const points = departments.map((_, index) => position(index, departments.length));

  return (
    <div className={cn("w-full", className)}>
      <ul aria-label="SES teams" className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:hidden">
        {departments.map((department) => (
          <li key={department.id} className="min-w-0">
            <Link
              href={`/departments/${department.slug}`}
              aria-label={department.name}
              className={cn(
                "flex min-h-[4.25rem] h-full items-center justify-center rounded-brutal-sm border-brutal px-2 py-3 text-center text-xs font-semibold leading-snug focus-ring",
                tileColor({ color: department.color ?? "paper" }),
              )}
            >
              {department.name}
            </Link>
          </li>
        ))}
      </ul>

      <div className="relative mx-auto hidden aspect-square w-full max-w-[35rem] xl:block">
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          className="absolute inset-0 size-full overflow-visible"
          fill="none"
        >
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            className="stroke-ink/45"
            strokeWidth={0.55}
            strokeDasharray="1 2"
          />
          <polygon
            points={points.map((point) => `${point.x},${point.y}`).join(" ")}
            className="stroke-ink/70"
            strokeWidth={0.8}
            strokeDasharray="1.8 1.2"
          />
          {points.map((point, index) => {
            const department = departments[index];
            const active = activeId === department.id;
            return (
              <g key={department.id}>
                {active && (
                  <line
                    x1="50"
                    y1="50"
                    x2={point.x}
                    y2={point.y}
                    strokeWidth={5}
                    className="stroke-link"
                    opacity={0.28}
                    strokeLinecap="round"
                    pointerEvents="none"
                    style={{ filter: "drop-shadow(0 0 5px var(--ses-link))" }}
                  />
                )}
                <line
                  x1="50"
                  y1="50"
                  x2={point.x}
                  y2={point.y}
                  strokeWidth={active ? 2.4 : 0.85}
                  className={active ? "stroke-link" : "stroke-ink/85"}
                  strokeLinecap="round"
                  pointerEvents="none"
                  style={active ? { filter: "drop-shadow(0 0 3px var(--ses-link))" } : undefined}
                />
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={active ? 1.7 : 0.85}
                  className={active ? "fill-link" : "fill-ink/70"}
                  pointerEvents="none"
                />
                <line
                  x1="50"
                  y1="50"
                  x2={point.x}
                  y2={point.y}
                  stroke="transparent"
                  strokeWidth={7}
                  strokeLinecap="round"
                  pointerEvents="stroke"
                  onPointerEnter={() => setHoveredId(department.id)}
                  onPointerLeave={() => setHoveredId(null)}
                  style={{ cursor: "pointer" }}
                />
              </g>
            );
          })}
        </svg>

        <div className="absolute left-1/2 top-1/2 z-20 flex min-w-[7.25rem] -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-brutal border-brutal bg-primary px-4 py-3 text-center text-on-primary shadow-brutal">
          <span className="font-display text-sm font-bold uppercase">{centerLabel}</span>
          <span className="mt-1 font-mono text-[10px] tracking-widest uppercase">{departments.length} teams</span>
        </div>

        <ul aria-label="SES teams">
          {departments.map((department, index) => {
            const active = activeId === department.id;
            const anotherActive = activeId !== null && !active;
            return (
              <li
                key={department.id}
                className={cn(
                  "absolute w-[6.5rem] -translate-x-1/2 -translate-y-1/2 transition-all duration-200",
                  active ? "z-40 scale-[1.13]" : "z-10",
                  anotherActive && "opacity-40 saturate-75",
                )}
                style={{ left: `${points[index].x}%`, top: `${points[index].y}%` }}
              >
                <Link
                  href={`/departments/${department.slug}`}
                  aria-label={department.name}
                  onPointerEnter={() => setHoveredId(department.id)}
                  onPointerLeave={() => setHoveredId(null)}
                  onFocus={() => setFocusedId(department.id)}
                  onBlur={() => setFocusedId(null)}
                  style={active ? { filter: "drop-shadow(0 0 9px color-mix(in srgb, var(--ses-link) 72%, transparent))" } : undefined}
                  className={cn(
                    "flex min-h-11 w-full items-center justify-center rounded-brutal-sm border-brutal px-1 py-1 text-center text-[10px] font-semibold leading-[1.15] transition-all duration-200 focus-ring",
                    tileColor({ color: department.color ?? "paper" }),
                    active && "border-[3px] border-link ring-[3px] ring-link ring-offset-2 ring-offset-bg shadow-brutal-lg brightness-105",
                  )}
                >
                  <span className="flex flex-col items-center justify-center">
                    {labelLines(department.name).map((line, lineIndex) => (
                      <span key={`${department.id}-${lineIndex}`}>{line}</span>
                    ))}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
