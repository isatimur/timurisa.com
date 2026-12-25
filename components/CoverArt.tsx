"use client";
import { useState } from "react";
import Image from "next/image";

export default function CoverArt({ slug, fallback, priority = false }: { slug: string; fallback?: string; priority?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return fallback ? <Image src={fallback} alt="" width={1200} height={630} /> : null;
  }
  return (
    <div className="cover-art">
      <Image
        src={`/cover-art/${slug}.svg`}
        alt=""
        width={440}
        height={630}
        unoptimized
        priority={priority}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
