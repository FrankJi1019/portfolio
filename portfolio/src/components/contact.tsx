import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEnvelope, faAward } from "@fortawesome/free-solid-svg-icons";
import { faGithub, faLinkedin } from "@fortawesome/free-brands-svg-icons";
import type { ContactLink } from "@/data/portfolio";

const ICONS: Record<string, typeof faEnvelope> = {
  Email: faEnvelope,
  GitHub: faGithub,
  LinkedIn: faLinkedin,
  Credly: faAward,
};

interface ContactProps {
  contact: ContactLink[];
}

export function Contact({ contact }: ContactProps) {
  return (
    <section id="contact" aria-label="Contact information" className="py-20">
      <h2 className="text-2xl font-bold">Get in Touch</h2>
      <p className="mt-4 max-w-lg text-[var(--muted)]">
        I&apos;m always open to interesting conversations and opportunities.
        Feel free to reach out.
      </p>
      <ul className="mt-8 space-y-3">
        {contact.map((link) => (
          <li key={link.label} className="group flex items-center gap-3">
            <FontAwesomeIcon icon={ICONS[link.label]} className="h-4 w-4 text-[var(--muted)] transition-colors group-has-[a:hover]:text-accent" />
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="relative text-sm transition-colors hover:text-accent after:absolute after:bottom-[-2px] after:left-0 after:h-px after:w-0 after:bg-accent after:transition-all after:duration-300 hover:after:w-full"
            >
              {link.display}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
