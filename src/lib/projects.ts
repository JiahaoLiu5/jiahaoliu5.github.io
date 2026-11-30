import { getTomlContent } from '@/lib/content';
import type { ProjectItem, ProjectMediaConfig, ProjectsContent } from '@/types/project';

export type MediaKind = 'image' | 'gif' | 'video';

export function mediaKind(src: string): MediaKind {
  if (/\.(mp4|webm)$/i.test(src)) return 'video';
  if (/\.gif$/i.test(src)) return 'gif';
  return 'image';
}

function checkMedia(slug: string, name: string, media?: ProjectMediaConfig) {
  if (!media) return;
  if (!media.src || !media.alt) throw new Error(`Project ${slug}: ${name} needs src and alt.`);
  if (mediaKind(media.src) !== 'image' && !media.poster) throw new Error(`Project ${slug}: ${name} is animated and needs a poster.`);
}

const linkKinds = ['code', 'docs', 'demo'];

export function getProjects(): ProjectsContent {
  const content = getTomlContent<ProjectsContent>('projects.toml');
  if (!content?.items?.length) throw new Error('content/projects.toml is missing, empty, or not valid TOML.');
  const slugs = new Set<string>();
  for (const item of content.items) {
    if (!/^[a-z0-9-]+$/.test(item.slug) || slugs.has(item.slug)) throw new Error(`Project slug "${item.slug}" is invalid or repeated.`);
    slugs.add(item.slug);
    checkMedia(item.slug, 'thumbnail', item.thumbnail);
    checkMedia(item.slug, 'hero', item.hero);
    item.gallery?.forEach((media, index) => checkMedia(item.slug, `gallery ${index + 1}`, media));
    for (const link of item.links ?? [])
      if (!linkKinds.includes(link.kind)) throw new Error(`Project ${item.slug}: link "${link.label}" has kind "${link.kind}". Project buttons are code, docs, or demo; papers are listed on the Research page.`);
  }
  return content;
}

export function getProject(slug: string): ProjectItem | undefined {
  return getProjects().items.find((item) => item.slug === slug);
}
