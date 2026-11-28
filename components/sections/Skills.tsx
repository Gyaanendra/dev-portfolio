"use client";

const frontendSkills = [
  "JavaScript",
  "React",
  "React Native",
  "Next.js",
  "TailwindCSS",
  "jQuery",
  "Expo",
  "HTML5",
  "CSS3",
  "Three.js",
  "P5.js",
  "Figma",
  "Canva",
];

const pythonAIMLSkills = [
  "Python",
  "PyTorch",
  "TensorFlow",
  "scikit-learn",
  "NumPy",
  "Pandas",
  "SciPy",
  "Matplotlib",
  "Streamlit",
];

const backendDevOpsHardwareSkills = [
  "Express.js",
  "FastAPI",
  "Flask",
  "PostgreSQL",
  "Firebase",
  "Docker",
  "Git",
  "GitHub",
  "Gunicorn",
  "Postman",
  "Render",
  "Markdown",
  "Bash Script",
  "Arduino",
  "ESP32",
];

const skillGroups = [
  {
    index: "01",
    title: "Frontend & Interface",
    items: frontendSkills,
  },
  {
    index: "02",
    title: "AI, ML & Data",
    items: pythonAIMLSkills,
  },
  {
    index: "03",
    title: "Backend, Infra & IoT",
    items: backendDevOpsHardwareSkills,
  },
];

export default function Skills() {
  return (
    <section
      id="skills"
      className="scroll-mt-28 sm:scroll-mt-32 pt-4 sm:pt-6 flex flex-col gap-10 fade-up-element"
    >
      {/* Header */}
      <div className="border-b border-border-custom pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2">
        <h2 className="font-display font-medium text-5xl md:text-6xl tracking-[-0.01em] leading-[1] text-foreground">
          Skills
        </h2>
        <span className="text-xs font-mono uppercase tracking-[0.2em] text-muted">
          Technical Arsenal &amp; Tools
        </span>
      </div>

      {/* 3-Column Editorial Index (Open Canvas, Hairline Dividers) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 font-mono fade-up-item delay-100">
        {skillGroups.map((group) => (
          <div
            key={group.title}
            className="flex flex-col gap-4 border-t border-border-custom/60 pt-5"
          >
            <div className="flex items-baseline justify-between">
              <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">
                <span className="text-accent mr-2">{group.index}</span>
                {group.title}
              </h3>
              <span className="text-[10px] text-muted">{group.items.length}</span>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {group.items.map((skill) => (
                <span
                  key={skill}
                  className="text-sm text-foreground/80 hover:text-accent transition-colors duration-150 cursor-default"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Minimalist Continuous Ticker */}
      <div className="border-y border-border-custom/60 py-4 overflow-hidden select-none fade-up-item delay-200">
        <div className="animate-marquee flex gap-10 whitespace-nowrap">
          {[...frontendSkills, ...pythonAIMLSkills, ...backendDevOpsHardwareSkills].map(
            (skill, idx) => (
              <span
                key={idx}
                className="text-sm md:text-base font-serif uppercase tracking-widest text-muted/60 hover:text-accent transition-colors duration-150 cursor-default"
              >
                {skill}
              </span>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
