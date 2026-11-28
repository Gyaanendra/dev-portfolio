"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import contactJson from "@/data/contact.json";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import {
  PhoneIcon,
  MailIcon,
  GithubIcon,
  LinkedinIcon,
} from "@animateicons/react/lucide";

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [copiedItem, setCopiedItem] = useState<string | null>(null);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedItem(label);
    setTimeout(() => setCopiedItem(null), 2000);
  };

  useGSAP(
    () => {
      if (!containerRef.current) return;
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) return;

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(".hero-title-row", {
        opacity: 0,
        y: 18,
        duration: 0.7,
      })
        .from(
          ".hero-copy-col",
          {
            opacity: 0,
            y: 20,
            duration: 0.7,
          },
          "-=0.45"
        )
        .from(
          ".hero-visual-col",
          {
            opacity: 0,
            x: 24,
            duration: 0.8,
          },
          "-=0.55"
        )
        .from(
          ".hero-footer-bar",
          {
            opacity: 0,
            y: 12,
            duration: 0.5,
          },
          "-=0.35"
        );
    },
    { scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      id="hero"
      style={{ fontFamily: "var(--font-trt-interval), 'TRT INTERVAL', monospace" }}
      className="relative w-full min-h-screen overflow-hidden flex flex-col justify-between select-none text-foreground bg-background"
    >
      {/* ─── FULL-HEIGHT RIGHT INK PORTRAIT BLEED ─── */}
      <div className="hero-visual-col pointer-events-none lg:absolute lg:inset-y-0 lg:right-0 lg:w-[54vw] w-full h-[44vh] sm:h-[50vh] lg:h-full relative z-0">
        <Image
          src="/gyanendra-ink-portrait.png"
          alt="Gyanendra Prakash Ink Portrait"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 54vw"
          className="object-cover object-[76%_18%] select-none"
        />
        {/* Soft edge blend so text on the left never collides with ink wisps */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent lg:bg-gradient-to-r lg:from-background lg:via-background/15 lg:to-transparent"
        />
      </div>

      {/* ─── FOREGROUND EDITORIAL CONTENT (Full-Screen Width) ─── */}
      <div className="relative z-10 max-w-[1440px] mx-auto w-full flex-1 px-6 sm:px-12 lg:px-20 pt-8 sm:pt-10 pb-8 flex flex-col justify-between gap-8">
        {/* TOP MICRO HEADER */}
        <div className="hero-title-row flex items-center justify-between w-full lg:max-w-[50%]">
          <div className="flex items-center gap-3 text-xs font-mono tracking-[0.25em] uppercase text-foreground">
            <span className="font-bold">GP</span>
            <span className="text-border-custom">/</span>
            <span className="text-muted">PORTFOLIO</span>
          </div>

          <div className="flex items-center gap-6 text-xs font-mono uppercase tracking-widest text-muted">
            <a href="#about" className="hover:text-accent transition-colors hidden sm:inline">
              About
            </a>
            <a href="#projects" className="hover:text-accent transition-colors hidden sm:inline">
              Projects
            </a>
            <a href="#contact" className="hover:text-accent transition-colors hidden sm:inline">
              Contact
            </a>
            <span className="font-display font-bold text-[28px] leading-none tracking-[0.01em] text-foreground">
              20.26
            </span>
          </div>
        </div>

        {/* MAIN LEFT EDITORIAL BLOCK */}
        <div className="hero-copy-col flex flex-col gap-6 lg:max-w-[50%] my-auto py-4">
          <div className="space-y-2.5">
            <p className="text-xs font-mono uppercase tracking-[0.25em] text-accent font-bold">
              AI Engineer &amp; Full Stack Developer
            </p>
            <h1 className="font-display font-black text-4xl sm:text-6xl xl:text-[4.5rem] tracking-[-0.01em] uppercase leading-[0.98] text-foreground">
              GYANENDRA
              <br />
              PRAKASH
            </h1>
          </div>

          <p className="text-sm sm:text-base leading-relaxed text-muted font-mono max-w-md">
            Architecting autonomous AI systems, scalable full-stack
            applications, and self-hosted cloud infrastructure — turning raw
            ideas into living software.
          </p>

          {/* Ink-Stamp CTA + Resume */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <a
              href="#projects"
              className="inline-flex items-center gap-3 bg-foreground text-background hover:bg-accent hover:text-background px-6 py-3 text-xs sm:text-sm font-mono font-bold uppercase tracking-widest transition-colors duration-200"
            >
              <span>Explore Work</span>
              <span aria-hidden="true">→</span>
            </a>
            <a
              href="/resume.pdf"
              download="Gyanendra_Prakash_Resume.pdf"
              className="inline-flex items-center gap-2 border border-border-custom hover:border-accent text-foreground hover:text-accent px-5 py-3 text-xs sm:text-sm font-mono uppercase tracking-widest transition-colors duration-200"
            >
              <span>Resume</span>
            </a>
          </div>

          {/* 3-Column Editorial Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-border-custom/60 font-mono">
            <div className="space-y-1.5">
              <h2 className="text-xs font-bold uppercase tracking-widest text-foreground">
                <span className="text-accent mr-1.5">01</span>AI SYSTEMS
              </h2>
              <p className="text-xs text-muted leading-relaxed">
                Autonomous agents, RAG pipelines &amp; fine-tuned LLMs.
              </p>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xs font-bold uppercase tracking-widest text-foreground">
                <span className="text-accent mr-1.5">02</span>FULL STACK
              </h2>
              <p className="text-xs text-muted leading-relaxed">
                Next.js, React, FastAPI, PostgreSQL &amp; GSAP.
              </p>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xs font-bold uppercase tracking-widest text-foreground">
                <span className="text-accent mr-1.5">03</span>INFRA
              </h2>
              <p className="text-xs text-muted leading-relaxed">
                24/7 self-hosted Linux server &amp; Docker ops.
              </p>
            </div>
          </div>
        </div>

        {/* BOTTOM ROW: Single-Line Minimalist Footer Contact Strip */}
        <div className="hero-footer-bar pt-4 border-t border-border-custom/60 flex flex-wrap items-center gap-y-2 gap-x-5 text-[11px] sm:text-xs text-muted lg:max-w-[54%]">
          <button
            onClick={() => handleCopy(contactJson.contact.tel, "phone")}
            className="flex items-center gap-1.5 text-foreground hover:text-accent transition-colors cursor-pointer group"
            title="Click to copy phone number"
          >
            <PhoneIcon size={12} className="text-accent pointer-events-none" />
            <span className="font-medium">{contactJson.contact.tel}</span>
            {copiedItem === "phone" && (
              <span className="text-[10px] font-mono text-accent">✓</span>
            )}
          </button>

          <button
            onClick={() => handleCopy(contactJson.contact.email, "email")}
            className="flex items-center gap-1.5 text-foreground hover:text-accent transition-colors cursor-pointer group"
            title="Click to copy email address"
          >
            <MailIcon size={12} className="text-accent pointer-events-none" />
            <span className="font-medium">{contactJson.contact.email}</span>
            {copiedItem === "email" && (
              <span className="text-[10px] font-mono text-accent">✓</span>
            )}
          </button>

          <a
            href={contactJson.contact.social.GitHub.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-foreground hover:text-accent transition-colors"
          >
            <GithubIcon size={12} className="text-accent pointer-events-none" />
            <span className="font-medium">GitHub</span>
          </a>

          <a
            href={contactJson.contact.social.LinkedIn.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-foreground hover:text-accent transition-colors"
          >
            <LinkedinIcon size={12} className="text-accent pointer-events-none" />
            <span className="font-medium">LinkedIn</span>
          </a>
        </div>
      </div>
    </section>
  );
}
