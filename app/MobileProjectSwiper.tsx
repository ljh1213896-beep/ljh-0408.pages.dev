'use client';

import { useEffect, useRef, useState } from 'react';
import type { Project } from './projectData';
import ProjectIndex, { lightFor } from './ProjectIndex';

// Compose portrait covers from the project photography, independent of the desktop strips.
const covers: Record<string, string[]> = {
  'salt-lake-habitat': ['salt-lake-sequence/effects/07.webp','salt-lake-sequence/effects/02.webp'],
  'tidal-moon-library': ['tidal-moon-detail/full/032.webp'],
  'myriad-formless': ['qixiang-detail/system/007.webp'],
  'medieval-pirate': ['medieval-pirate-detail/renders/06.webp','medieval-pirate-detail/renders/08.webp'],
  'digital-nomad': ['digital-nomad-detail/effects/02.webp'],
  'autumn-market': ['autumn-market-detail/effects/01.webp','autumn-market-detail/effects/02.webp'],
  'experiments': ['other-works-detail/cover/01.webp','other-works-detail/cover/02.webp'],
};

export default function MobileProjectSwiper({ projects }: { projects: Project[] }) {
  const railRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLElement>(null);
  const redirectTimer = useRef<number | null>(null);
  const [active, setActive] = useState(0);
  const [entering, setEntering] = useState(false);

  useEffect(() => {
    const rail = railRef.current;
    const contact = contactRef.current;
    if (!rail || !contact) return;

    const slides = Array.from(rail.querySelectorAll<HTMLElement>('[data-mobile-slide]'));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.target === contact && (!entry.isIntersecting || entry.intersectionRatio < .86)) {
          if (redirectTimer.current) window.clearTimeout(redirectTimer.current);
          setEntering(false);
        }
        if (!entry.isIntersecting) return;
        const index = Number((entry.target as HTMLElement).dataset.mobileSlide ?? 0);
        if (entry.intersectionRatio >= .58) setActive(index);
        if (entry.target !== contact || entry.intersectionRatio < .86) return;

        setEntering(true);
        if (redirectTimer.current) window.clearTimeout(redirectTimer.current);
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        redirectTimer.current = window.setTimeout(() => {
          const rect = contact.getBoundingClientRect();
          setEntering(false);
          if (rect.bottom < innerHeight * .35 || rect.top > innerHeight * .65 || Math.abs(rect.left) > innerWidth * .2) return;
          document.getElementById('contact')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        }, reducedMotion ? 120 : 900);
      });
    }, { root: rail, threshold: [.25, .58, .86] });

    slides.forEach(slide => observer.observe(slide));
    return () => {
      observer.disconnect();
      if (redirectTimer.current) window.clearTimeout(redirectTimer.current);
    };
  }, []);

  function select(index: number) {
    const rail = railRef.current;
    const target = rail?.children[index] as HTMLElement | undefined;
    if (!rail || !target) return;
    rail.scrollTo({
      left: target.offsetLeft - (rail.clientWidth - target.offsetWidth) / 2,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  const total = projects.length + 1;

  return (
    <div className="mobile-project-gallery" style={{ '--gallery-light': lightFor(projects[active] ?? projects[0]) } as React.CSSProperties} aria-label="左右滑动切换作品">
      <div className="mobile-gallery-head">
        <span>PROJECT ARCHIVE</span>
        <span>{active === projects.length ? 'CONTACT' : String(active + 1).padStart(2, '0') + ' / ' + String(projects.length).padStart(2, '0')}</span>
      </div>
      <div className="mobile-project-rail" ref={railRef}>
        {projects.map((project, index) => (
          <article className="mobile-project-slide" data-mobile-slide={index} key={project.slug}>
            <a href={`/projects/${project.slug}`} aria-label={`查看 ${project.fullTitle}`}>
              <div className={'portrait-cover cover-' + project.slug} aria-hidden="true">
                {covers[project.slug]?.map(src => <img key={src} src={'/projects/' + src} alt="" loading="lazy" />)
                  ?? <img src={project.image} alt="" loading="lazy" />}
              </div>
              <span className="mobile-project-shade" aria-hidden="true" />
              <div className="mobile-project-copy">
                <span>{project.no} / {project.year}</span>
                <h2>{project.title}</h2>
                <p>{project.en}</p>
              </div>
              <i aria-hidden="true">↗</i>
            </a>
          </article>
        ))}
        <article className={`mobile-contact-slide ${entering ? 'is-entering' : ''}`} data-mobile-slide={projects.length} ref={contactRef}>
          <a href="#contact" aria-label="继续滑动到联系区域">
            <div className="mobile-contact-orbit" aria-hidden="true"><i /><i /><i /></div>
            <span>08 / CONTACT</span>
            <h2>LET&apos;S<br />CONNECT</h2>
            <p>{entering ? '滑动完成 · 正在进入联系页' : '点击进入联系页'}</p>
            <b aria-hidden="true">→</b>
          </a>
        </article>
      </div>
      <ProjectIndex projects={projects} current={active} select={select} />
      <div className="mobile-gallery-foot">
        <span>SWIPE →</span>
        <i><b style={{ transform: `scaleX(${(active + 1) / total})` }} /></i>
        <button type="button" onClick={() => select(projects.length)}>CONTACT →</button>
      </div>
    </div>
  );
}
