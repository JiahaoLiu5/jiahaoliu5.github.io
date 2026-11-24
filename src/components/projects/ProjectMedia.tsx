'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Pause, Play } from 'lucide-react';
import { assetPath } from '@/lib/paths';
import type { ProjectMediaConfig } from '@/types/project';

const isVideo = (src: string) => /\.(mp4|webm)$/i.test(src);
const isGif = (src: string) => /\.gif$/i.test(src);
const videoType = (src: string) => (/\.webm$/i.test(src) ? 'video/webm' : 'video/mp4');

interface ProjectMediaProps {
  media: ProjectMediaConfig;
  sizes: string;
  priority?: boolean;
  /** Cards sit inside a link, so they never render a button of their own. */
  controls?: boolean;
}

/**
 * Renders an image, GIF, or short silent video. Videos play only while visible
 * and never start on their own for visitors who prefer reduced motion.
 */
export default function ProjectMedia({ media, sizes, priority, controls = false }: ProjectMediaProps) {
  const video = useRef<HTMLVideoElement>(null);
  const pausedByVisitor = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const sync = () => {
      if (visible && !motion.matches && !pausedByVisitor.current) {
        element.muted = true;
        element.play().catch(() => undefined);
      } else {
        element.pause();
      }
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: 0.4 });
    observer.observe(element);
    motion.addEventListener('change', sync);
    return () => { observer.disconnect(); motion.removeEventListener('change', sync); };
  }, []);

  if (isVideo(media.src)) {
    const toggle = () => {
      const element = video.current;
      if (!element) return;
      pausedByVisitor.current = !element.paused;
      if (element.paused) element.play().catch(() => undefined);
      else element.pause();
    };
    return <>
      <video ref={video} muted loop playsInline preload={priority ? 'auto' : 'metadata'} poster={media.poster && assetPath(media.poster)}
        aria-label={media.alt} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}>
        <source src={assetPath(media.src)} type={videoType(media.src)} />
        {media.fallback && <source src={assetPath(media.fallback)} type={videoType(media.fallback)} />}
      </video>
      {controls && <button type="button" className="portfolio-media-toggle" onClick={toggle} aria-label={playing ? 'Pause video' : 'Play video'}>
        {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
      </button>}
    </>;
  }

  if (isGif(media.src)) {
    return <picture>
      <source media="(prefers-reduced-motion: reduce)" srcSet={assetPath(media.poster || media.src)} />
      <img src={assetPath(media.src)} alt={media.alt} loading={priority ? 'eager' : 'lazy'} />
    </picture>;
  }

  return <Image src={assetPath(media.src)} alt={media.alt} fill sizes={sizes} priority={priority} />;
}
