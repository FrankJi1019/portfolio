"use client";

import { useState } from "react";
import TextType from "./react-bits/text-type";

interface HeroSubtitleProps {
  text: string;
}

export function HeroSubtitle({ text }: HeroSubtitleProps) {
  const [replayCount, setReplayCount] = useState(0);

  return (
    <TextType
      // A new key remounts TextType so it types the text again from the start.
      key={replayCount}
      as="h2"
      text={text}
      prefix="> "
      loop={false}
      typingSpeed={55}
      initialDelay={replayCount === 0 ? 500 : 0}
      cursorStyle="block"
      cursorClassName="text-accent"
      className="mt-4 cursor-pointer select-none font-mono text-lg text-[var(--muted)] sm:text-xl"
      onClick={() => setReplayCount((count) => count + 1)}
    />
  );
}
