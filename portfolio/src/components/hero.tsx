import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircle } from "@fortawesome/free-solid-svg-icons";
import type { HeroData } from "@/data/portfolio";
import TextType from "./react-bits/text-type";
import ShinyText from "./react-bits/shiny-text";

interface HeroProps {
  hero: HeroData;
  resumeUrl: string;
  isContactVisible: boolean;
}

// ShinyText parses colours on a canvas, which can't resolve CSS variables. Mirrors --color-accent.
const STATUS_TEXT_COLOR = "#22d3ee";

export function Hero({ hero, resumeUrl, isContactVisible }: HeroProps) {
  return (
    <section aria-label="Introduction" className="relative flex min-h-[60vh] flex-col justify-center py-16 sm:min-h-[calc(100vh-73px)] sm:py-20">
      <div className="mb-8 flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--background)]/60 px-3 py-1.5 w-fit font-mono backdrop-blur-sm">
        <span className="relative flex items-center justify-center">
          <span aria-hidden="true" className="status-ping absolute h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <FontAwesomeIcon icon={faCircle} className="relative text-[6px] text-emerald-400 animate-[pulse-dot_2s_ease-in-out_infinite]" />
        </span>
        <ShinyText
          text={`status: ${hero.statusText}`}
          color={STATUS_TEXT_COLOR}
          shineColor="#ffffff"
          speed={2.5}
          delay={3}
          className="text-xs"
        />
      </div>

      <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">
        <span className="name-flow bg-clip-text text-transparent">
          {hero.heading}
        </span>
      </h1>
      <TextType
        as="h2"
        text={hero.subtitle}
        prefix="> "
        loop={false}
        typingSpeed={55}
        initialDelay={500}
        cursorStyle="block"
        cursorClassName="text-accent"
        className="mt-4 font-mono text-lg text-[var(--muted)] sm:text-xl"
      />
      <p className="mt-6 max-w-lg text-[var(--muted)] leading-relaxed">
        {hero.tagline}
      </p>
      <div className="mt-4 flex flex-wrap gap-3 font-mono text-xs text-[var(--muted)]">
        {hero.techBadges.map((badge) => (
          <span key={badge} className="rounded border border-[var(--border)] px-2 py-1 transition-colors hover:border-accent hover:text-accent">{badge}</span>
        ))}
      </div>
      <div className="mt-10 flex gap-4">
        <a
          href={resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-accent-hover hover:shadow-lg hover:shadow-accent/30"
        >
          View Resume
        </a>
        {isContactVisible && (
          <a
            href="#contact"
            className="rounded-md border border-accent/50 px-5 py-2.5 text-sm font-medium text-accent transition-all hover:border-accent hover:bg-accent/10"
          >
            Get in Touch
          </a>
        )}
      </div>
      <p className="group mt-6 hidden w-fit items-center gap-1.5 font-mono text-xs text-[var(--muted)] md:flex">
        Press{" "}
        <kbd className="kbd-key rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px]">Ctrl</kbd>
        <kbd className="kbd-key rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px]">K</kbd>
        {" "}to open command palette
      </p>
    </section>
  );
}
