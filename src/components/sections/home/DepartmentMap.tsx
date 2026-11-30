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

// Preserve the original single-ring Ferris-wheel layout. Wider, fixed-size cards
// and concise line breaks keep long names readable without moving nodes off the ring.
const RADIUS = 39;

function position(index: number, count: number) {
  const angle = (-90 + (360 / count) * index) * (Math.PI / 180);
  return { x: 50 + RADIUS * Math.cos(angle), y: 50 + RADIUS * Math.sin(angle) };
}

function labelLines(name: string) {
  const separator = name.indexOf(" & ");
  if (separator < 0) return [name];
  return [`${name.slice(0, separator)} &`, name.slice(separator + 3)];
}

export function DepartmentMap({ departments, centerLabel, className }: DepartmentMapProps) {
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
          <polygon
            points={points.map((point) => `${point.x},${point.y}`).join(" ")}
            className="stroke-ink"
            strokeWidth={0.6}
            strokeDasharray="2 1.5"
          />
          {points.map((point, index) => (
            <line
              key={departments[index].id}
              x1="50"
              y1="50"
              x2={point.x}
              y2={point.y}
              strokeWidth={0.55}
              className="stroke-ink"
            />
          ))}
        </svg>

        <div className="absolute left-1/2 top-1/2 flex min-w-[7.25rem] -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-brutal border-brutal bg-primary px-4 py-3 text-center text-on-primary shadow-brutal">
          <span className="font-display text-sm font-bold uppercase">{centerLabel}</span>
          <span className="mt-1 font-mono text-[10px] tracking-widest uppercase">{departments.length} teams</span>
        </div>

        <ul aria-label="SES teams">
          {departments.map((department, index) => (
            <li
              key={department.id}
              className="absolute w-[6.5rem] -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${points[index].x}%`, top: `${points[index].y}%` }}
            >
              <Link
                href={`/departments/${department.slug}`}
                aria-label={department.name}
                className={cn(
                  "flex min-h-11 w-full items-center justify-center rounded-brutal-sm border-brutal px-1 py-1 text-center text-[10px] font-semibold leading-[1.15] focus-ring",
                  tileColor({ color: department.color ?? "paper" }),
                )}
              >
                <span className="flex flex-col items-center justify-center">
                  {labelLines(department.name).map((line, lineIndex) => (
                    <span key={`${department.id}-${lineIndex}`}>{line}</span>
                  ))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
