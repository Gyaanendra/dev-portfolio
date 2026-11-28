import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/sections/Footer";

export default function NotFound() {
  return (
    <div
      style={{ fontFamily: "var(--font-trt-interval), 'TRT INTERVAL', monospace" }}
      className="min-h-screen w-full bg-background text-foreground flex flex-col justify-between select-none overflow-x-hidden"
    >
      {/* Top Minimalist Bar */}
      <header className="max-w-6xl mx-auto w-full px-5 sm:px-10 lg:px-12 pt-6 sm:pt-8 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <Link
          href="/"
          className="text-sm sm:text-base text-foreground hover:text-accent transition-colors font-bold tracking-tight"
        >
          Gyanendra Prakash
        </Link>

        <div className="inline-flex items-center gap-2 border border-border-custom px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[9px] sm:text-[10px] uppercase tracking-[0.18em] sm:tracking-[0.2em] text-muted">
          <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          <span>STATUS 404 · ROUTE UNMAPPED</span>
        </div>
      </header>

      {/* Center Editorial 404 Stage */}
      <main className="max-w-6xl mx-auto w-full px-5 sm:px-10 lg:px-12 py-8 sm:py-12 flex flex-col-reverse lg:flex-row items-center justify-between gap-10 lg:gap-12 my-auto">
        {/* Left: Punchy Techy-Intellectual Copy + Go Back Link */}
        <div className="flex flex-col gap-4 sm:gap-5 max-w-md text-center lg:text-left items-center lg:items-start">
          <h1 className="font-mono font-bold text-4xl sm:text-6xl lg:text-7xl tracking-tight leading-none text-foreground">
            Segfault!
          </h1>

          <p className="text-xs sm:text-sm md:text-base leading-relaxed text-foreground/80 font-mono">
            It looks like Tesla rerouted the alternating current in our neural
            graph, so this coordinate cannot be resolved at the moment.
          </p>

          <p className="text-[11px] sm:text-xs text-muted font-mono leading-relaxed">
            If you would be so kind as to return to the origin while we
            recalibrate the manifold. Thanks!
          </p>

          <div className="pt-1 sm:pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-mono font-bold text-accent hover:text-foreground transition-colors group"
            >
              <span
                aria-hidden="true"
                className="group-hover:-translate-x-1 transition-transform"
              >
                →
              </span>
              <span className="underline underline-offset-4 decoration-accent">
                Go back
              </span>
            </Link>
          </div>
        </div>

        {/* Right: Fluid Adaptive 4 [Tesla Ink] 4 Collage (matched cap-height proportions) */}
        <div className="relative flex items-center justify-center select-none">
          <div className="relative flex items-baseline justify-center font-display font-black text-[clamp(6rem,18vw,13.5rem)] leading-[0.95] tracking-[-0.01em] text-foreground">
            <span>4</span>
            <div className="relative -mx-[0.04em] -translate-y-[0.18em] w-[1.15em] h-[1.15em] shrink-0 self-end pointer-events-none">
              <Image
                src="/images/footer-collage/tesla-ink.png"
                alt="Nikola Tesla Ink Illustration"
                fill
                priority
                sizes="(max-width: 640px) 160px, 280px"
                className="object-contain object-bottom drop-shadow-sm"
              />
            </div>
            <span>4</span>
          </div>
        </div>
      </main>

      {/* Preserved Crowd Footer */}
      <Footer />
    </div>
  );
}
