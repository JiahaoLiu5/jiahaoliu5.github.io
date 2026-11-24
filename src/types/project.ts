export interface ProjectMediaConfig {
  /** Image, GIF, MP4 or WebM under /public. Videos and GIFs also need `poster`. */
  src: string;
  /** Second video format for browsers that cannot play `src`. */
  fallback?: string;
  /** Still frame, shown before playback and when the visitor prefers reduced motion. */
  poster?: string;
  alt: string;
  caption?: string;
}

export interface ProjectLink {
  label: string;
  url?: string;
  kind: 'code' | 'paper' | 'docs' | 'demo';
}

export interface ProjectFact {
  label: string;
  value: string;
}

export interface ProjectStep {
  title: string;
  text: string;
}

export interface ProjectSkillGroup {
  title: string;
  points: string[];
}

export interface ProjectDecision {
  question: string;
  choice: string;
  why: string;
}

export interface ProjectResult {
  value: string;
  label: string;
}

export interface ProjectOption {
  name: string;
  values: string;
}

export type ProjectFigure = 'blend' | 'topology' | 'conversation';

export interface ProjectItem {
  slug: string;
  title: string;
  tagline: string;
  /** One or two sentences for the card and the page description. */
  summary: string;
  status: string;
  keywords: string[];
  thumbnail: ProjectMediaConfig;
  hero?: ProjectMediaConfig;
  figure?: ProjectFigure;
  figure_caption?: string;
  overview: string;
  role: string;
  links: ProjectLink[];
  facts: ProjectFact[];
  steps: ProjectStep[];
  skills: ProjectSkillGroup[];
  decisions: ProjectDecision[];
  results?: ProjectResult[];
  results_note?: string;
  options?: ProjectOption[];
  quickstart?: string;
  quickstart_note?: string;
  gallery?: ProjectMediaConfig[];
  credits: string;
}

export interface ProjectsContent {
  title: string;
  description: string;
  items: ProjectItem[];
}
