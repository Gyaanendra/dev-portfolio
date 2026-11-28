import Image from "next/image";

interface AboutProps {
  isChatOpen?: boolean;
  onToggleChat?: () => void;
}

export default function About({ isChatOpen = false, onToggleChat }: AboutProps) {
  return (
    <section
      id="about"
      className="scroll-mt-24 max-w-5xl mx-auto w-full px-6 pt-12 sm:pt-16 pb-6 flex flex-col gap-10 fade-up-element bg-background text-foreground"
    >
      {/* Header */}
      <div className="border-b border-border-custom pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2">
        <h2 className="font-display font-medium text-5xl md:text-6xl tracking-[-0.01em] leading-[1] text-foreground">
          About
        </h2>
        <span className="text-xs font-mono text-muted">
          ( The developer behind the pixels &amp; models )
        </span>
      </div>

      {/* Simple Clean Split: Original Photo Left, Content Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: Original Portrait Photo */}
        <div className="lg:col-span-5 relative flex justify-center lg:justify-start">
          <div className="relative w-full max-w-[360px] aspect-[4/4.8] overflow-hidden border border-border-custom">
            <Image
              src="/images/me1.jpg"
              alt="Gyanendra Prakash"
              fill
              sizes="(max-width: 1024px) 100vw, 360px"
              className="object-cover grayscale contrast-110 hover:grayscale-0 transition-all duration-500 select-none"
              priority
            />
          </div>
        </div>

        {/* Right: Clean Editorial Statement + Narrative + Pillars + CTAs */}
        <div className="lg:col-span-7 flex flex-col gap-6 font-mono">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.25em] text-accent font-bold">
              Identity &amp; Craft
            </p>
            <h3 className="font-serif text-3xl sm:text-4xl leading-[1.15] tracking-tight text-foreground">
              Gyanendra Prakash —{" "}
              <span className="text-accent">AI Engineer</span>
              {" & "}Full Stack Developer.
            </h3>
          </div>

          <div className="space-y-4 text-xs sm:text-sm leading-relaxed text-muted max-w-xl">
            <p>
              Currently a <strong className="text-foreground">3rd-year B.Tech CSE</strong> student
              at Bennett University and <strong className="text-foreground">3x hackathon winner</strong>,
              focused on building autonomous AI systems, intelligent agents, and scalable
              full-stack applications.
            </p>
            <p>
              I self-host custom cloud AI infrastructure—including a cloud-based{" "}
              <strong className="text-foreground">Hermes AI agent</strong>—and converted a
              repurposed desktop PC into a 24/7 Linux home server. Off the clock, I&apos;m gaming,
              exploring cinema, or trying new recipes in the kitchen.
            </p>
          </div>

          {/* 3-Column Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-5 border-t border-border-custom/60">
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold uppercase tracking-widest text-foreground">
                AI &amp; LLMS
              </h4>
              <p className="text-xs text-muted leading-relaxed">
                AI Agents, Fine-Tuning, RAG, Ollama &amp; PyTorch.
              </p>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-xs font-bold uppercase tracking-widest text-foreground">
                FULL STACK
              </h4>
              <p className="text-xs text-muted leading-relaxed">
                Next.js, React, FastAPI, PostgreSQL &amp; GSAP.
              </p>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-xs font-bold uppercase tracking-widest text-foreground">
                BUILDER
              </h4>
              <p className="text-xs text-muted leading-relaxed">
                3x Hackathon Winner, Linux Server &amp; Docker.
              </p>
            </div>
          </div>

          {/* Clean Stamp CTAs */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="/resume.pdf"
              download="Gyanendra_Prakash_Resume.pdf"
              className="inline-flex items-center gap-3 bg-foreground text-background hover:bg-accent hover:text-background px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-widest transition-colors duration-200"
            >
              <span>Download Resume</span>
              <span aria-hidden="true">↓</span>
            </a>

            {onToggleChat && (
              <button
                type="button"
                onClick={onToggleChat}
                className={`inline-flex items-center gap-2.5 border px-5 py-3 text-xs sm:text-sm uppercase tracking-widest transition-colors duration-200 cursor-pointer ${
                  isChatOpen
                    ? "border-accent bg-accent/10 text-accent font-bold"
                    : "border-border-custom hover:border-accent text-foreground hover:text-accent"
                }`}
                aria-expanded={isChatOpen}
              >
                <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                <span>{isChatOpen ? "Close AI Wingman" : "Chat with AI Wingman"}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
