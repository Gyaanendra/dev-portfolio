import workJson from "@/data/work.json";
import { renderFormattedText } from "@/utils/text";

export default function Experience() {
  return (
    <section
      id="work"
      className="scroll-mt-24 flex flex-col gap-10 fade-up-element"
    >
      <div className="border-b border-border-custom pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2">
        <h2 className="font-display font-medium text-5xl md:text-6xl tracking-[-0.01em] leading-[1] text-foreground">
          Experience
        </h2>
        <span className="text-xs font-mono uppercase tracking-[0.2em] text-muted">
          Engineering Timeline
        </span>
      </div>

      <div className="flex flex-col divide-y divide-border-custom/60">
        {workJson.work.map((job, index) => (
          <div
            key={index}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-8 first:pt-2 last:pb-2 group fade-up-item"
            style={{ transitionDelay: `${(index + 1) * 120}ms` }}
          >
            {/* Left Metadata Column */}
            <div className="lg:col-span-4 flex flex-col gap-2 font-mono">
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted">
                <span>
                  {job.start} — {job.end}
                </span>
                {job.end.toLowerCase() === "present" && (
                  <span className="relative flex h-2 w-2" title="Current Position">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
                  </span>
                )}
              </div>

              <div className="text-base font-bold text-accent">
                @ {job.company}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-muted pt-1">
                <span>{job.location}</span>
                {job.links?.map((link, lIdx) => (
                  <a
                    key={lIdx}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground hover:text-accent underline underline-offset-4 decoration-border-custom hover:decoration-accent transition-colors"
                  >
                    {link.type} ↗
                  </a>
                ))}
              </div>
            </div>

            {/* Right Role & Impact Column */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="font-bold text-foreground font-serif text-2xl md:text-3xl tracking-tight">
                  {job.title}
                </h3>
                {job.badges &&
                  job.badges.map((badge: string, bIdx: number) => (
                    <span
                      key={bIdx}
                      className="text-[10px] font-mono font-bold text-accent border border-accent/50 px-2 py-0.5 uppercase tracking-widest"
                    >
                      {badge}
                    </span>
                  ))}
              </div>

              <ul className="text-xs sm:text-sm leading-relaxed text-muted space-y-3 font-mono">
                {job.description.map((desc, dIdx) => (
                  <li key={dIdx} className="flex items-start gap-3">
                    <span className="text-accent mt-0.5 select-none">—</span>
                    <span>{renderFormattedText(desc)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
