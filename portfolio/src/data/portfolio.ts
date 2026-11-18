import { cache } from "react";
import { toSafeRichText } from "@/lib/rich-text";

export interface Role {
  title: string;
  company: string;
  period: string;
  // Sanitised HTML.
  description: string;
}

export interface EducationEntry {
  institution: string;
  degree: string;
  period: string;
  // Sanitised HTML.
  description: string;
}

export interface Project {
  title: string;
  // Sanitised HTML.
  description: string;
  tech: string[];
  link?: string;
}

export interface SkillCategory {
  label: string;
  items: string[];
}

export interface Certification {
  name: string;
  issuer: string;
  issued: string;
  expires: string;
  credlyUrl?: string;
}

export interface ContactLink {
  label: string;
  href: string;
  display: string;
}

export interface NavLink {
  href: string;
  label: string;
}

export interface HeroData {
  statusText: string;
  heading: string;
  subtitle: string;
  tagline: string;
  techBadges: string[];
}

export interface MetaData {
  name: string;
  title: string;
  siteUrl: string;
  siteName: string;
  locale: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  ogDescription: string;
  twitterDescription: string;
  googleVerification: string;
  resumeUrl: string;
}

export type SectionId =
  | "about"
  | "experience"
  | "education"
  | "certifications"
  | "projects"
  | "skills"
  | "contact";

export type SectionVisibility = Record<SectionId, boolean>;

export interface PortfolioData {
  meta: MetaData;
  hero: HeroData;
  // Sanitised HTML.
  about: string;
  experience: Role[];
  education: EducationEntry[];
  projects: Project[];
  skills: SkillCategory[];
  certifications: Certification[];
  contact: ContactLink[];
  visibility: SectionVisibility;
  navLinks: NavLink[];
}

const API_URL =
  "https://qamcukdm60.execute-api.ap-southeast-2.amazonaws.com/portfolio/sections";

// Invalidated on demand by /api/revalidate when content is published from the CMS.
export const PORTFOLIO_CACHE_TAG = "portfolio-content";

// Page order; also drives the header nav, command palette and terminal commands.
const SECTIONS: { id: SectionId; label: string }[] = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "certifications", label: "Certifications" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

// Sections default to visible, so a missing visibility file or a newly added section never hides content.
function toVisibility(stored: Partial<Record<string, boolean>> | undefined): SectionVisibility {
  return Object.fromEntries(
    SECTIONS.map(({ id }) => [id, stored?.[id] !== false])
  ) as SectionVisibility;
}

function toNavLinks(visibility: SectionVisibility): NavLink[] {
  return SECTIONS.filter(({ id }) => visibility[id]).map(({ id, label }) => ({
    href: `#${id}`,
    label,
  }));
}

function formatPeriod(startDate: string, endDate: string, isCurrentRole?: boolean): string {
  const format = (d: string) => {
    const [month, year] = d.split("/");
    const date = new Date(Number(year), Number(month) - 1);
    return date.toLocaleDateString("en-NZ", { month: "short", year: "numeric" });
  };

  const start = format(startDate);
  const end = isCurrentRole || !endDate ? "Present" : format(endDate);
  return `${start} — ${end}`;
}

export const fetchPortfolioData = cache(async (): Promise<PortfolioData> => {
  const res = await fetch(API_URL, {
    next: { revalidate: 300, tags: [PORTFOLIO_CACHE_TAG] },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch portfolio data: ${res.status}`);
  }

  const json = await res.json();
  const visibility = toVisibility(json.visibility?.sections);

  return {
    meta: {
      name: json.seo.name,
      title: json.seo.title,
      siteUrl: json.seo.siteUrl,
      siteName: json.seo.siteName,
      locale: json.seo.locale,
      seoTitle: json.seo.seoTitle,
      seoDescription: json.seo.seoDescription,
      seoKeywords: json.seo.seoKeywords,
      ogDescription: json.seo.ogDescription,
      twitterDescription: json.seo.twitterDescription,
      googleVerification: json.seo.googleVerification,
      resumeUrl: json.seo.resumeUrl,
    },
    hero: {
      statusText: json.hero.heroStatusText,
      heading: json.hero.heroHeading,
      subtitle: json.hero.heroSubtitle,
      tagline: json.hero.heroTagline,
      techBadges: json.hero.heroTechBadges,
    },
    about: toSafeRichText(json.about.about, "blankLines"),
    experience: json.experience.experience.map(
      (exp: { title: string; company: string; startDate: string; endDate: string; isCurrentRole?: boolean; description: string }) => ({
        title: exp.title,
        company: exp.company,
        period: formatPeriod(exp.startDate, exp.endDate, exp.isCurrentRole),
        description: toSafeRichText(exp.description, "lines"),
      })
    ),
    education: json.education.education.map(
      (edu: { institution: string; degree: string; startDate: string; endDate: string; description: string }) => ({
        institution: edu.institution,
        degree: edu.degree,
        period: formatPeriod(edu.startDate, edu.endDate),
        description: toSafeRichText(edu.description, "lines"),
      })
    ),
    projects: json.projects.projects
      // Filtered here so the page, terminal and metadata all skip hidden projects.
      .filter((proj: { isHidden?: boolean }) => !proj.isHidden)
      .map((proj: { title: string; description: string; tech: string[]; link?: string }) => ({
        title: proj.title,
        description: toSafeRichText(proj.description, "single"),
        tech: proj.tech,
        link: proj.link,
      })
    ),
    skills: json.skills.skills,
    certifications: json.certifications.certifications.map(
      (cert: { name: string; issuer: string; issuedDate: string; expiresDate: string; credlyUrl?: string }) => ({
        name: cert.name,
        issuer: cert.issuer,
        issued: cert.issuedDate,
        expires: cert.expiresDate,
        credlyUrl: cert.credlyUrl,
      })
    ),
    contact: json.contact.contact,
    visibility,
    navLinks: toNavLinks(visibility),
  };
});
