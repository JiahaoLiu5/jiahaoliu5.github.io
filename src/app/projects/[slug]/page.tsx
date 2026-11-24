import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, FileText, Github } from 'lucide-react';
import BlendFigure from '@/components/projects/BlendFigure';
import ConversationFigure from '@/components/projects/ConversationFigure';
import ProjectMedia from '@/components/projects/ProjectMedia';
import TopologyFigure from '@/components/projects/TopologyFigure';
import { getProject, getProjects } from '@/lib/projects';
import { assetPath } from '@/lib/paths';
import type { ProjectLink } from '@/types/project';

type ProjectPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().items.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  const image = project.hero?.poster || project.thumbnail.poster || project.thumbnail.src;
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${slug}/` },
    openGraph: { type: 'article', title: project.title, description: project.summary, url: `/projects/${slug}/`, images: [{ url: assetPath(image) }] },
  };
}

const linkIcons = { code: Github, paper: FileText, docs: BookOpen, demo: ArrowUpRight };

function ProjectButton({ link, primary }: { link: ProjectLink; primary: boolean }) {
  const Icon = linkIcons[link.kind];
  if (!link.url) return <button type="button" className="portfolio-button" disabled><Icon aria-hidden="true" /> {link.label}</button>;
  return <a className={`portfolio-button${primary ? ' is-primary' : ''}`} href={link.url} target="_blank" rel="noopener noreferrer">
    <Icon aria-hidden="true" /> {link.label}
  </a>;
}

const externalLinks = {
  a: (props: React.ComponentProps<'a'>) => <a href={props.href} target="_blank" rel="noopener noreferrer">{props.children}</a>,
};

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const { items } = getProjects();
  const index = items.findIndex((item) => item.slug === slug);
  const next = items[(index + 1) % items.length];

  return (
    <article className="portfolio-detail">
      <Link className="theme-detail-back page-enter" href="/projects/">
        <ArrowLeft aria-hidden="true" /> Back to projects
      </Link>
      <header className="portfolio-header page-enter enter-step-1">
        <p className="portfolio-status">{project.status}</p>
        <h1>{project.title}</h1>
        <p className="portfolio-tagline">{project.tagline}</p>
        <div className="portfolio-buttons" aria-label="Project links">
          {project.links.map((link, position) => <ProjectButton key={link.label} link={link} primary={position === 0} />)}
        </div>
      </header>
      {project.hero && <figure className="portfolio-hero page-enter enter-step-2">
        <div className="portfolio-hero-frame"><ProjectMedia media={project.hero} sizes="(max-width: 1000px) calc(100vw - 44px), 944px" priority controls /></div>
        {project.hero.caption && <figcaption>{project.hero.caption}</figcaption>}
      </figure>}
      <dl className="portfolio-facts page-enter enter-step-3">
        {project.facts.map((fact) => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}
      </dl>
      <section className="portfolio-section" aria-labelledby="overview-title">
        <h2 id="overview-title">Overview</h2>
        <div className="portfolio-prose"><ReactMarkdown components={externalLinks}>{project.overview}</ReactMarkdown></div>
        <p className="portfolio-role"><strong>My role.</strong> {project.role}</p>
      </section>
      <section className="portfolio-section" aria-labelledby="built-title">
        <h2 id="built-title">What I built</h2>
        <div className="portfolio-skills">
          {project.skills.map((group) => <div key={group.title}>
            <h3>{group.title}</h3>
            <ul>{group.points.map((point) => <li key={point}>{point}</li>)}</ul>
          </div>)}
        </div>
      </section>
      <section className="portfolio-section" aria-labelledby="how-title">
        <h2 id="how-title">How it works</h2>
        <ol className="portfolio-steps">
          {project.steps.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>)}
        </ol>
        {project.figure && <figure className="portfolio-interactive">
          {project.figure === 'blend' && <BlendFigure />}
          {project.figure === 'topology' && <TopologyFigure />}
          {project.figure === 'conversation' && <ConversationFigure />}
          {project.figure_caption && <figcaption>{project.figure_caption}</figcaption>}
        </figure>}
      </section>
      <section className="portfolio-section" aria-labelledby="decisions-title">
        <h2 id="decisions-title">Design decisions</h2>
        <div className="portfolio-decisions">
          {project.decisions.map((decision) => <div key={decision.question}>
            <h3>{decision.question}</h3>
            <p><strong>{decision.choice}</strong> {decision.why}</p>
          </div>)}
        </div>
      </section>
      {project.results && <section className="portfolio-section" aria-labelledby="results-title">
        <h2 id="results-title">What we learned</h2>
        <dl className="portfolio-results">
          {project.results.map((result) => <div key={result.label}><dt>{result.value}</dt><dd>{result.label}</dd></div>)}
        </dl>
        {project.results_note && <div className="portfolio-note"><ReactMarkdown components={externalLinks}>{project.results_note}</ReactMarkdown></div>}
      </section>}
      {project.gallery && <section className="portfolio-section" aria-labelledby="gallery-title">
        <h2 id="gallery-title">In the system</h2>
        <div className="portfolio-gallery">
          {project.gallery.map((media) => <figure key={media.src}>
            <div className="portfolio-hero-frame"><ProjectMedia media={media} sizes="(max-width: 700px) calc(100vw - 44px), 461px" controls /></div>
            {media.caption && <figcaption>{media.caption}</figcaption>}
          </figure>)}
        </div>
      </section>}
      <section className="portfolio-section" aria-labelledby="try-title">
        <h2 id="try-title">Try it and change it</h2>
        {project.quickstart && <pre className="portfolio-code"><code>{project.quickstart}</code></pre>}
        {project.quickstart_note && <div className="portfolio-prose"><ReactMarkdown components={externalLinks}>{project.quickstart_note}</ReactMarkdown></div>}
        {project.options && <div className="portfolio-options">
          <table>
            <thead><tr><th scope="col">What you can change</th><th scope="col">Options</th></tr></thead>
            <tbody>{project.options.map((option) => <tr key={option.name}><th scope="row">{option.name}</th><td>{option.values}</td></tr>)}</tbody>
          </table>
        </div>}
      </section>
      <footer className="portfolio-credits">
        <div className="portfolio-note"><ReactMarkdown components={externalLinks}>{project.credits}</ReactMarkdown></div>
        <Link className="portfolio-next" href={`/projects/${next.slug}/`}>
          <span>Next project</span>
          <strong>{next.title} <ArrowRight aria-hidden="true" /></strong>
        </Link>
      </footer>
    </article>
  );
}
