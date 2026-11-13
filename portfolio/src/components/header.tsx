"use client";

import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faXmark, faTerminal, faDesktop } from "@fortawesome/free-solid-svg-icons";
import { useTerminalMode } from "./terminal-mode-provider";
import { usePortfolioData } from "./portfolio-data-provider";

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [logoReplayCount, setLogoReplayCount] = useState(0);
  const { isTerminalMode, toggleTerminalMode } = useTerminalMode();
  const { navLinks } = usePortfolioData();

  function handleLogoClick() {
    setLogoReplayCount((count) => count + 1);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur-sm">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <a href="#" aria-label="Home" onClick={handleLogoClick}>
          {/* A new key remounts the SVG, which restarts its CSS draw animation. */}
          <svg key={logoReplayCount} width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 2L28.5 9V23L16 30L3.5 23V9L16 2Z" stroke="currentColor" strokeWidth="1.5" pathLength={1} className="logo-draw-stroke text-accent" />
            <path d="M11 10H21M11 10V22M11 16H18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" pathLength={1} className="logo-draw-stroke logo-draw-stroke-late text-accent" />
            <circle cx="21" cy="10" r="1.5" fill="currentColor" className="logo-draw-dot text-accent" />
            <circle cx="18" cy="16" r="1.5" fill="currentColor" className="logo-draw-dot text-accent" />
            <circle cx="11" cy="22" r="1.5" fill="currentColor" className="logo-draw-dot text-accent" />
          </svg>
        </a>

        <div className="flex items-center gap-4">
          {!isTerminalMode && (
            <div className="hidden items-center gap-6 md:flex">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="relative text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)] after:absolute after:bottom-[-4px] after:left-0 after:h-[2px] after:w-0 after:bg-accent after:transition-all hover:after:w-full"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}

          <button
            onClick={toggleTerminalMode}
            aria-label={isTerminalMode ? "Switch to normal view" : "Switch to terminal view"}
            title={isTerminalMode ? "Normal view" : "Terminal view"}
            className="hidden rounded-md p-2 text-[var(--muted)] transition-colors hover:text-accent md:block"
          >
            <FontAwesomeIcon icon={isTerminalMode ? faDesktop : faTerminal} className="h-4 w-4" />
          </button>

          {!isTerminalMode && (
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle menu"
              className="rounded-md p-2 text-[var(--muted)] md:hidden"
            >
              <FontAwesomeIcon icon={isOpen ? faXmark : faBars} className="h-5 w-5" />
            </button>
          )}
        </div>
      </nav>

      {isOpen && !isTerminalMode && (
        <div className="absolute left-0 right-0 top-full border-t border-[var(--border)] bg-[var(--background)] px-6 py-4 shadow-lg md:hidden">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className="block py-2 text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
