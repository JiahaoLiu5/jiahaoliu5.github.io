import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import ProjectMedia from '@/components/projects/ProjectMedia';
import { getProjects } from '@/lib/projects';

export function generateMetadata(): Metadata {
  const { title, description } = getProjects();
  return {
    title,
    description,
    alternates: { canonical: '/projects/' },
    openGraph: { type: 'website', title, description, url: '/projects/' },
  };
}

export default function ProjectsPage() {
  const { title, description, items } = getProjects();
  return (
    <div className="portfolio-page">
      <header className="research-page-heading page-enter">
        <h1>{title}</h1>
        <p>{description}</p>
      </header>
      <section className="portfolio-grid" aria-label="Project list">
        {items.map((project, index) => (
          <article className="portfolio-card page-enter" key={project.slug} style={{ animationDelay: `${140 + index * 70}ms` }}>
            <Link className="theme-link" href={`/projects/${project.slug}/`} aria-labelledby={`card-${project.slug}`}>
              <figure className="theme-image">
                <ProjectMedia media={project.thumbnail} priority={index < 3}
                  sizes="(max-width: 500px) calc(100vw - 44px), (max-width: 760px) calc(50vw - 33px), 333px" />
              </figure>
              <div className="portfolio-card-heading">
                <p className="portfolio-status">{project.status}</p>
                <h2 id={`card-${project.slug}`} className="theme-title">{project.title}</h2>
              </div>
              <div className="portfolio-card-text">
                <p className="portfolio-card-summary">{project.summary}</p>
                <p className="theme-keywords">{project.keywords.join(' · ')}</p>
              </div>
              <span className="theme-read-more">View Project <ArrowUpRight aria-hidden="true" /></span>
            </Link>
          </article>
        ))}
      </section>
    </div>
  );
}
