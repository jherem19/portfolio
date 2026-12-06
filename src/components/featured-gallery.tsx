"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import type { ProjectSummary } from "@/types/cms";

export function FeaturedGallery({ projects }: { projects: ProjectSummary[] }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const gallery = root.current;
    if (!gallery) return;
    const enabled = window.matchMedia("(min-width: 1001px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const rows = Array.from(gallery.children) as HTMLElement[];
    let baseline: { height: number; cells: { element: HTMLElement; x: number; y: number; width: number }[] }[] = [];
    let frame = 0;
    let strength = 0;
    let targetStrength = 0;
    let x = 0, y = 0, targetX = 0, targetY = 0;
    const reset = () => {
      gallery.style.height = "";
      rows.forEach((row) => { row.style.height = ""; Array.from(row.children).forEach((child) => { const card = child as HTMLElement; card.style.flex = ""; card.style.height = ""; }); });
    };
    const measure = () => {
      reset();
      const bounds = gallery.getBoundingClientRect();
      baseline = rows.map((row) => ({ height: row.offsetHeight, cells: Array.from(row.children).map((child) => {
        const element = child as HTMLElement;
        const rect = element.getBoundingClientRect();
        return { element, x: rect.left - bounds.left + rect.width / 2, y: rect.top - bounds.top + rect.height / 2, width: rect.width };
      }) }));
    };
    const influence = (distance: number, radius: number) => Math.pow(Math.max(0, 1 - Math.pow(distance / radius, 2)), 2);
    const animate = () => {
      strength += (targetStrength - strength) * .16;
      x += (targetX - x) * .16; y += (targetY - y) * .16;
      if (!enabled.matches || strength < .001 && targetStrength === 0) { reset(); frame = 0; return; }
      const total = baseline.reduce((sum, row) => sum + row.height, 0);
      const weighted = baseline.map((row) => row.height * (1 + .65 * strength * influence(Math.abs(y - (row.cells[0]?.y ?? 0)), 320)));
      const sum = weighted.reduce((a, b) => a + b, 0);
      gallery.style.height = `${total + Math.max(0, rows.length - 1) * 16}px`;
      let nearest: HTMLElement | null = null, minimum = Infinity;
      baseline.forEach((row, i) => {
        rows[i].style.height = `${total * weighted[i] / sum}px`;
        const widths = row.cells.map((cell) => {
          const distance = Math.hypot(x - cell.x, y - cell.y);
          if (distance < minimum) { minimum = distance; nearest = cell.element; }
          return cell.width * (1 + strength * influence(distance, 440));
        });
        const available = gallery.clientWidth - Math.max(0, row.cells.length - 1) * 16;
        const widthSum = widths.reduce((a, b) => a + b, 0);
        row.cells.forEach((cell, j) => { cell.element.style.flex = `0 0 ${available * widths[j] / widthSum}px`; cell.element.style.height = "100%"; });
      });
      gallery.querySelectorAll("video").forEach((video) => {
        if (video.parentElement === nearest && targetStrength && !document.hidden) void video.play().catch(() => {});
        else video.pause();
      });
      frame = requestAnimationFrame(animate);
    };
    const move = (event: MouseEvent) => {
      if (!enabled.matches) return;
      if (!frame && strength < .001) measure();
      const bounds = gallery.getBoundingClientRect();
      targetX = event.clientX - bounds.left; targetY = event.clientY - bounds.top;
      if (!strength) { x = targetX; y = targetY; }
      targetStrength = 1;
      if (!frame) frame = requestAnimationFrame(animate);
    };
    const leave = () => { targetStrength = 0; gallery.querySelectorAll("video").forEach((video) => video.pause()); };
    const resize = () => { cancelAnimationFrame(frame); frame = 0; strength = 0; targetStrength = 0; measure(); };
    gallery.addEventListener("mousemove", move);
    gallery.addEventListener("mouseleave", leave);
    window.addEventListener("resize", resize);
    enabled.addEventListener("change", resize);
    return () => { cancelAnimationFrame(frame); reset(); gallery.removeEventListener("mousemove", move); gallery.removeEventListener("mouseleave", leave); window.removeEventListener("resize", resize); enabled.removeEventListener("change", resize); };
  }, [projects]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const videos = root.current?.querySelectorAll("video") ?? [];
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      const video = entry.target as HTMLVideoElement;
      if (entry.isIntersecting && !media.matches && !window.matchMedia("(min-width: 1001px) and (hover: hover) and (pointer: fine)").matches) void video.play().catch(() => {});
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
