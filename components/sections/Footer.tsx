export default function Footer() {
  return (
    <footer className="relative w-full mt-12 sm:mt-16 bg-background overflow-hidden select-none">
      {/* Full-Width 35vh Crowd Strip (Entire illustration visible, tiled cleanly across wide screens) */}
      <div
        role="img"
        aria-label="Scientists, Philosophers and Thinkers"
        className="relative w-full h-[35vh] min-h-[220px] max-h-[380px]"
        style={{
          backgroundImage: "url('/images/footer-crowd.png')",
          backgroundRepeat: "repeat-x",
          backgroundSize: "auto 100%",
          backgroundPosition: "bottom center",
        }}
      >
        {/* Centered Floating Credit Pill */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 bg-foreground/90 text-background backdrop-blur-md px-4 py-1.5 border border-border-custom/40 shadow-lg flex items-center gap-2 text-[11px] font-mono whitespace-nowrap">
          <span className="text-background/70">designed &amp; coded by</span>
          <span className="font-bold text-background">Gyanendra Prakash</span>
        </div>
      </div>
    </footer>
  );
}
