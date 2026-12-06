"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import type { ProjectSummary } from "@/types/cms";

export function FeaturedGallery({ projects }: { projects: ProjectSummary[] }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const videos = root.current?.querySelectorAll("video") ?? [];
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      const video = entry.target as HTMLVideoElement;
      if (entry.isIntersecting && !media.matches) void video.play().catch(() => {});
      else video.pause();
    }), { threshold: .2 });
    videos.forEach((video) => observer.observe(video));
    const stop = () => { if (media.matches) videos.forEach((video) => video.pause()); };
    media.addEventListener("change", stop);
    return () => { observer.disconnect(); media.removeEventListener("change", stop); };
  }, [projects]);
  if (!projects.length) return null;
  const rows = [];
  for (let i = 0; i < projects.length; i += i === 0 ? 3 : 4) rows.push(projects.slice(i, i + (i === 0 ? 3 : 4)));
  return <div className="featured-gallery" ref={root}>
    {rows.map((row, i) => <div className="featured-gallery-row" key={i}>
      {row.map((project) => <Link className="featured-gallery-card" key={project.slug} href={`/work/${project.slug}`} aria-label={`View ${project.title}`}>
        {project.cover_video ? <video muted loop playsInline preload="none" poster={project.cover_image} src={project.cover_video} aria-label={`${project.title} preview`} /> : <Image fill src={project.cover_image} alt={project.title} sizes="(max-width: 600px) 90vw, (max-width: 1000px) 45vw, 40vw" style={{ objectPosition: `${project.cover_position_x}% ${project.cover_position_y}%` }} />}
        <span className="featured-gallery-caption">{project.title}<ArrowUpRight aria-hidden="true" /></span>
      </Link>)}
    </div>)}
  </div>;
}
