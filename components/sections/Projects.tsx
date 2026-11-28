"use client";

import { useState } from "react";
import projectsJson from "@/data/projects.json";

export default function Projects() {
  const [activeProject, setActiveProject] = useState<number | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  return (
    <section
      id="projects"
      className="scroll-mt-24 flex flex-col gap-8 fade-up-element relative"
      onMouseMove={handleMouseMove}
    >
      {/* Section Header */}
      <div className="border-b border-border-custom pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2">
        <h2 className="font-display font-medium text-5xl md:text-6xl tracking-[-0.01em] leading-[1] text-foreground">
          Projects
        </h2>
        <span className="text-xs font-mono text-muted">
          ✦ Hover over any project to reveal image preview
        </span>
      </div>

      {/* Floating Hover Image Preview (Intelligent Boundary Tracking, Never Occluding Buttons) */}
      {activeProject !== null && projectsJson.projects[activeProject]?.image && (
        <div
          className="hidden md:block fixed top-0 left-0 z-40 pointer-events-none w-72 lg:w-[360px] aspect-[16/10.5] rounded-xl overflow-hidden border-2 border-border-custom bg-card shadow-2xl animate-[previewPopIn_250ms_cubic-bezier(0.16,1,0.3,1)] transition-transform duration-150 ease-out"
          style={{
            transform: `translate3d(${
              typeof window !== "undefined"
                ? mousePos.x > window.innerWidth * 0.52
                  ? Math.max(20, mousePos.x - 380)
                  : Math.min(mousePos.x + 28, window.innerWidth - 380)
                : 280
            }px, ${
              typeof window !== "undefined"
                ? Math.max(70, Math.min(mousePos.y - 110, window.innerHeight - 260))
                : 200
            }px, 0) rotate(${
              typeof window !== "undefined" && mousePos.x > window.innerWidth * 0.52 ? "3deg" : "-3deg"
            })`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={activeProject}
            src={projectsJson.projects[activeProject].image}
            alt={projectsJson.projects[activeProject].title}
            className="w-full h-full object-cover grayscale contrast-110 group-hover:grayscale-0 animate-[imageCrossfade_300ms_cubic-bezier(0.16,1,0.3,1)]"
          />
        </div>
      )}

      {/* Project List Rows */}
      <div className="flex flex-col border-t border-border-custom font-mono">
        {projectsJson.projects.map((project, index) => {
          const numStr = String(index + 1).padStart(2, "0");
          const isHovered = activeProject === index;

          return (
            <div
              key={index}
              onMouseEnter={() => setActiveProject(index)}
              onMouseLeave={() => setActiveProject(null)}
              className={`group relative flex flex-col md:flex-row justify-between items-start md:items-center py-7 px-4 md:px-6 border-b border-border-custom transition-all duration-300 ${
                isHovered ? "bg-card/60" : "bg-transparent"
              }`}
            >
              {/* Sweep Accent Indicator Line */}
              <div
                className={`absolute left-0 top-0 bottom-0 w-1 bg-accent transition-opacity duration-300 ${
                  isHovered ? "opacity-100" : "opacity-0"
                }`}
              />

              {/* Left Column: Num + Title + Description */}
              <div className="flex flex-col gap-2 max-w-2xl">
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="font-display text-[28px] leading-none text-accent font-bold tracking-[0.01em] select-none">
                    0{numStr}
                  </span>
                  <h3 className="font-serif text-2xl md:text-3xl font-bold tracking-tight text-foreground transition-colors group-hover:text-accent">
                    {project.title}
                  </h3>
                  {project.dates?.includes("In Progress") && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border border-accent/60 bg-accent/10 text-accent text-[10px] font-bold uppercase tracking-widest shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                      In Progress
                    </span>
                  )}
                </div>

                <p className="text-xs md:text-sm text-muted leading-relaxed pl-8">
                  {project.description}
                </p>

                {/* Tech Pills */}
                {project.technologies && project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-2 pl-8 pt-1">
                    {project.technologies.map((tech, tIdx) => (
                      <span
                        key={tIdx}
                        className="text-[10px] text-muted/80 uppercase px-2 py-0.5 border border-border-custom rounded-sm bg-background select-none group-hover:border-accent/40 group-hover:text-foreground transition-colors"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                {/* Inline Thumbnail for Mobile Devices */}
                {project.image && (
                  <div className="md:hidden w-full h-40 mt-3 rounded-md border border-border-custom overflow-hidden bg-neutral-950">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              {/* Right Column: Date + Action Links & Arrow */}
              <div className="flex items-center gap-4 mt-4 md:mt-0 pl-8 md:pl-0 shrink-0">
                <div className="flex flex-col items-end gap-2">
                  {project.dates && (
                    <span className="text-[10px] text-muted/60 font-mono">{project.dates}</span>
                  )}
                  {project.links && project.links.length > 0 ? (
                    <div className="flex items-center gap-3 text-xs font-semibold">
                      {project.links.map((link, lIdx) => (
                        <a
                          key={lIdx}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 border border-border-custom px-3 py-1.5 rounded-sm text-foreground hover:border-accent hover:text-accent transition-colors bg-card/40"
                        >
                          <span>[{link.type.toLowerCase()}]</span>
                          <span className="text-[10px]">↗</span>
                        </a>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-muted/50 italic">[in progress]</span>
                  )}
                </div>

                <span className="text-lg text-muted/40 group-hover:text-accent group-hover:translate-x-1 transition-all duration-300">
                  →
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
