"use client";

import Image from "next/image";
import { useState } from "react";
import { publicAssetUrl } from "@/lib/assets/url";

export interface AvatarProps {
  name: string;
  photo?: string | null;
  color?: string;
  className?: string;
}

const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

export function Avatar({ name, photo, color = "bg-yellow", className = "" }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const resolvedPhoto = publicAssetUrl(photo);

  return (
    <div className={`brut-sm overflow-hidden ${className}`}>
      {resolvedPhoto && !failed ? (
        <Image
          src={resolvedPhoto}
          alt={`Portrait of ${name}`}
          width={480}
          height={480}
          unoptimized
          loading="lazy"
          onError={() => setFailed(true)}
          className="aspect-square w-full object-cover object-[50%_24%] transition-transform duration-300 ease-out group-hover:scale-110 group-focus-within:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      ) : (
        <div
          role="img"
          aria-label={`${name} (portrait unavailable)`}
          className={`flex aspect-square w-full items-center justify-center text-5xl font-bold transition-transform duration-300 ease-out group-hover:scale-110 motion-reduce:transition-none ${color}`}
        >
          <span aria-hidden="true">{initials(name)}</span>
        </div>
      )}
    </div>
  );
}

export default Avatar;
