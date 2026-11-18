import { RichText } from "./rich-text";

interface AboutProps {
  about: string;
}

export function About({ about }: AboutProps) {
  return (
    <section id="about" className="py-20">
      <h2 className="text-2xl font-bold">About</h2>
      <RichText html={about} className="mt-8 text-[var(--muted)] leading-relaxed max-w-2xl" />
    </section>
  );
}
