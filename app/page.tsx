'use client';

import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import LjhScene from './LjhScene';
import { projects as works } from './projectData';
import ProjectIndex, { lightFor } from './ProjectIndex';
import ProjectCarouselScene from './ProjectCarouselScene';
import MobileProjectSwiper from './MobileProjectSwiper';
import ContactClient from './ContactClient';
import ProfileBooks from './ProfileBooks';
import SiteMark from './SiteMark';
import EntryPrelude from './EntryPrelude';
import { homeContent, menuContent, profileContent } from './siteContent';

const chapters = [
  { layout: 'statement', tag: homeContent.hero.tag, title: <><span className="manifesto-title">{homeContent.hero.mainTitle}</span><small>{homeContent.hero.subtitle}</small><i /><span className="manifesto-line">{homeContent.hero.linePrefix}<em>{homeContent.hero.lineEmphasis}</em>{homeContent.hero.lineMiddle}<strong>{homeContent.hero.lineStrong}</strong></span><small>{homeContent.hero.lineEnglish}</small></>, copy: '' },
  ...homeContent.principles.map((item, index) => ({ layout: ['glyph-left', 'glyph-right', 'glyph-bottom'][index], tag:item.tag, title:<>{item.title}</>, copy:item.copy })),
];

function clamp(value: number, min = 0, max = 1) { return Math.min(max, Math.max(min, value)); }

export default function Home() {
  const heroRef = useRef<HTMLElement>(null);
  const galleryRef = useRef<HTMLElement>(null);
  const profileRef = useRef<HTMLElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const menuRef = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const jumpTo = useRef<(index: number) => void>(() => {});
  const [currentWork, setCurrentWork] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const opener = menuButton.current;
    const menu = menuRef.current;
    menu?.querySelector('button')?.focus({ preventScroll: true });
    document.documentElement.classList.add('menu-open');
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
      if (event.key !== 'Tab' || !menu) return;
      const items = menu.querySelectorAll<HTMLElement>('button, a');
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('menu-open');
      opener?.focus({ preventScroll: true });
    };
  }, [menuOpen]);

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = new Lenis({
      lerp: .1, smoothWheel: !reduced && !matchMedia('(pointer: coarse)').matches, wheelMultiplier: .9,
      virtualScroll: ({event}) => !event.defaultPrevented && !profileRef.current?.querySelector('.is-reading') && !document.documentElement.matches('.is-entering,.menu-open'),
    });
    // A detail link can address an individual slide in either layout.
    const restoreWork = () => {
      const gallery = galleryRef.current;
      if (!gallery || !location.hash.startsWith('#work/')) return;
      const index = Math.max(0, works.findIndex(work => work.slug === location.hash.slice(6)));
      const rail = gallery.querySelector<HTMLElement>('.mobile-project-rail');
      const slide = rail?.children[index] as HTMLElement | undefined;
      const horizontal = !!rail?.clientWidth;
      if (horizontal && slide) {
        rail.scrollLeft = slide.offsetLeft - (rail.clientWidth - slide.offsetWidth) / 2;
      }
      const travel = horizontal ? 0 : gallery.offsetHeight - window.innerHeight;
      lenis.scrollTo(gallery.offsetTop + travel * index / Math.max(1, works.length - 1), { immediate: true, force: true });
    };
    restoreWork();
    window.addEventListener('hashchange', restoreWork);
    let frame = 0;
    let scrollSnapping = false;
    let snapTimer = 0;
    let settleTimer = 0;
    const snapTo = (target: number, duration = 1.05) => {
      if (scrollSnapping) return;
      duration *= .72;
      scrollSnapping = true;
      lenis.scrollTo(target, {
        duration,
        immediate: reduced,
        lock: true,
        easing: value => 1 - Math.pow(1 - value, 4),
        force: true,
        onComplete: () => {
          window.clearTimeout(snapTimer);
          scrollSnapping = false;
        },
      });
      window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(() => { scrollSnapping = false; }, duration * 1000 + 480);
    };
    jumpTo.current = index => {
      const gallery = galleryRef.current;
      if (!gallery || index < 0 || index >= works.length) return;
      const target = gallery.offsetTop + (gallery.offsetHeight - innerHeight) * index / Math.max(1, works.length - 1);
      window.clearTimeout(settleTimer);
      scrollSnapping = false;
      snapTo(target, .92);
    };
    let previousProject = -1;
    let lastY = -1, lastWidth = 0, lastHeight = 0;
    let dirty = true;
    const layoutObserver = new ResizeObserver(() => { dirty = true; });
    if (galleryRef.current) layoutObserver.observe(galleryRef.current);
    if (profileRef.current) layoutObserver.observe(profileRef.current);
    const render = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(render);
      if (!dirty && lastY === scrollY && lastWidth === innerWidth && lastHeight === innerHeight) return;
      dirty = false;
      lastY = scrollY;
      lastWidth = innerWidth;
      lastHeight = innerHeight;
      const hero = heroRef.current;
      const gallery = galleryRef.current;
      const profile = profileRef.current;
      if (!hero || !gallery || !profile) return;
      const heroTravel = Math.max(1, hero.offsetHeight - window.innerHeight);
      const hp = clamp(window.scrollY / heroTravel);
      const profileProgress = clamp((window.scrollY - (hero.offsetTop + heroTravel)) / Math.max(1, window.innerHeight));
      const galleryTop = gallery.offsetTop;
      const gp = clamp((window.scrollY - galleryTop) / Math.max(1, gallery.offsetHeight - window.innerHeight));
      const profileEase = profileProgress * profileProgress * (3 - 2 * profileProgress);
      const backEase = clamp(profileProgress / .58); const backFlight = backEase * backEase * (3 - 2 * backEase);
      const leftEase = clamp((profileProgress - .08) / .78); const leftFlight = leftEase * leftEase * (3 - 2 * leftEase);
      const rightEase = clamp((profileProgress - .18) / .82); const rightFlight = rightEase * rightEase * (3 - 2 * rightEase);
      profile.style.setProperty('--profile-enter', String(profileEase));
      profile.style.setProperty('--profile-enter-shift', `${(1 - profileEase) * 82}px`);
      profile.style.setProperty('--profile-enter-scale', String(.9 + profileEase * .1));
      profile.style.setProperty('--profile-section-lift', `${(1 - profileProgress) * -100}vh`);
      profile.style.setProperty('--profile-back-flight', String(backFlight));
      profile.style.setProperty('--profile-left-flight', String(leftFlight));
      profile.style.setProperty('--profile-right-flight', String(rightFlight));
      profile.style.setProperty('--profile-back-x', `${(1 - backFlight) * 2}vw`);
      profile.style.setProperty('--profile-back-y', `${(1 - backFlight) * -9}vh`);
      profile.style.setProperty('--profile-back-z', `${(1 - backFlight) * 560}px`);
      profile.style.setProperty('--profile-back-turn', `${(1 - backFlight) * 132}deg`);
      profile.style.setProperty('--profile-back-roll', `${(1 - backFlight) * -48}deg`);
      profile.style.setProperty('--profile-back-scale', String(.08 + backFlight * .92));
      profile.style.setProperty('--profile-left-x', `${(1 - leftFlight) * 41}vw`);
      profile.style.setProperty('--profile-left-y', `${(1 - leftFlight) * 11}vh`);
      profile.style.setProperty('--profile-left-z', `${(1 - leftFlight) * 520}px`);
      profile.style.setProperty('--profile-left-turn', `${24 + (1 - leftFlight) * 128}deg`);
      profile.style.setProperty('--profile-left-roll', `${(1 - leftFlight) * -74}deg`);
      profile.style.setProperty('--profile-left-scale', String(.06 + leftFlight * .94));
      profile.style.setProperty('--profile-right-x', `${(1 - rightFlight) * -41}vw`);
      profile.style.setProperty('--profile-right-y', `${(1 - rightFlight) * 11}vh`);
      profile.style.setProperty('--profile-right-z', `${(1 - rightFlight) * 520}px`);
      profile.style.setProperty('--profile-right-turn', `${-24 - (1 - rightFlight) * 128}deg`);
      profile.style.setProperty('--profile-right-roll', `${(1 - rightFlight) * 74}deg`);
      profile.style.setProperty('--profile-right-scale', String(.06 + rightFlight * .94));
      gallery.style.setProperty('--gallery-progress', String(gp));
      chapterRefs.current.forEach((chapter, i) => {
        if (!chapter) return;
        const center = i / (chapters.length - 1);
        const distance = Math.abs(hp - center);
        const opacity = clamp(1 - distance * (innerWidth <= 1000 ? 4.8 : 7.2)) * (i === chapters.length - 1 ? 1 - profileEase : 1);
        chapter.style.opacity = String(opacity);
        chapter.style.transform = `translateY(${(hp - center) * -90}px)`;
        chapter.style.pointerEvents = opacity > .5 ? 'auto' : 'none';
      });

      const current = Math.round(gp * (works.length - 1));
      if (previousProject !== current) {
        previousProject = current;
        setCurrentWork(current);
      }
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const rel = i - gp * (works.length - 1);
        const active = clamp(1 - Math.abs(rel) * 4.5);
        card.style.transform = 'translate3d(-50%,-50%,0)';
        card.style.opacity = String(active);
        card.style.pointerEvents = active > .55 ? 'auto' : 'none';
        card.inert = active <= .55;
        card.style.zIndex = String(20 - Math.round(Math.abs(rel) * 2));
      });

    };
    const onPointer = (event: PointerEvent) => {
      const cursor = cursorRef.current;
      if (!cursor || event.pointerType === 'touch') return;
      cursor.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0) translate(-50%,-50%)';
    };
    const onWheel = (event: WheelEvent) => {
      const hero = heroRef.current;
      const profile = profileRef.current;
      const gallery = galleryRef.current;
      const contact = contactRef.current;
      if (event.ctrlKey || event.defaultPrevented || document.documentElement.matches('.is-entering,.menu-open')) return;
      if (!hero || !profile || !gallery || !contact || window.innerWidth <= 1000) return;
      const sheet = profile.querySelector<HTMLElement>('.is-reading .profile-wall-inner');
      if (sheet) {
        // The pointer may still be over the original wall while it moves to the center.
        if (!sheet.contains(event.target as Node) || sheet.scrollHeight <= sheet.clientHeight) {
          event.preventDefault();
          sheet.scrollTop += event.deltaY * (event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? sheet.clientHeight : 1);
        }
        return;
      }
      if (Math.abs(event.deltaY) < 2) return;
      const start = hero.offsetTop;
      const travel = Math.max(1, hero.offsetHeight - window.innerHeight);
      const currentY = window.scrollY;
      const direction = event.deltaY > 0 ? 1 : -1;
      if (scrollSnapping) {
        event.preventDefault();
        return;
      }

      if (currentY >= start - 2 && currentY <= start + travel + 2) {
        const currentStep = Math.round(clamp((currentY - start) / travel) * (chapters.length - 1));
        const nextStep = currentStep + direction;
        event.preventDefault();
        if (scrollSnapping) return;
        if (nextStep >= chapters.length) snapTo(profile.offsetTop, 1.2);
        else if (nextStep >= 0) snapTo(start + travel * (nextStep / (chapters.length - 1)), 1.12);
        return;
      }

      const profileStart = profile.offsetTop;
      const profileEnd = profileStart + profile.offsetHeight;
      if (currentY > start + travel && currentY < profileStart - 2) {
        event.preventDefault();
        snapTo(direction > 0 ? profileStart : start + travel, .8);
        return;
      }
      if (currentY > start + travel && currentY >= profileStart - 3 && currentY < profileEnd - 3) {
        event.preventDefault();
        if (scrollSnapping) return;
        snapTo(direction > 0 ? gallery.offsetTop : start + travel, 1.15);
        return;
      }

      const galleryStart = gallery.offsetTop;
      const galleryTravel = Math.max(1, gallery.offsetHeight - window.innerHeight);
      if (currentY >= galleryStart - 3 && currentY <= galleryStart + galleryTravel + 3) {
        const currentProject = Math.round(clamp((currentY - galleryStart) / galleryTravel) * (works.length - 1));
        const nextProject = currentProject + direction;
        event.preventDefault();
        if (scrollSnapping) return;
        if (nextProject < 0) snapTo(profileStart, 1.15);
        else if (nextProject >= works.length) snapTo(contact.offsetTop, 1.2);
        else snapTo(galleryStart + galleryTravel * (nextProject / (works.length - 1)), .95);
      }
    };
    const onScrollSettled = () => {
      window.clearTimeout(settleTimer);
      if (window.innerWidth <= 1000 || scrollSnapping) return;
      settleTimer = window.setTimeout(() => {
        if (scrollSnapping) return;
        const hero = heroRef.current;
        const gallery = galleryRef.current;
        if (!hero || !gallery) return;
        const currentY = window.scrollY;
        const heroTravel = Math.max(1, hero.offsetHeight - window.innerHeight);
        if (currentY >= hero.offsetTop && currentY <= hero.offsetTop + heroTravel) {
          const step = Math.round(clamp((currentY - hero.offsetTop) / heroTravel) * (chapters.length - 1));
          const target = hero.offsetTop + heroTravel * step / (chapters.length - 1);
          if (Math.abs(target - currentY) > 3) snapTo(target, .72);
          return;
        }
        const galleryTravel = Math.max(1, gallery.offsetHeight - window.innerHeight);
        if (currentY >= gallery.offsetTop && currentY <= gallery.offsetTop + galleryTravel) {
          const step = Math.round(clamp((currentY - gallery.offsetTop) / galleryTravel) * (works.length - 1));
          const target = gallery.offsetTop + galleryTravel * step / (works.length - 1);
          if (Math.abs(target - currentY) > 3) snapTo(target, .72);
        }
      }, 150);
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: false, capture: true });
    window.addEventListener('scroll', onScrollSettled, { passive: true });
    lenis.on('scroll', onScrollSettled);
    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(snapTimer);
      window.clearTimeout(settleTimer);
      lenis.off('scroll', onScrollSettled);
      layoutObserver.disconnect();
      window.removeEventListener('hashchange', restoreWork);
      lenis.destroy();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('wheel', onWheel, { capture: true });
      window.removeEventListener('scroll', onScrollSettled);
    };
  }, []);

  // Mobile browsers restore the document scroll but can lose the nested rail position.
  const rememberProject = (event: React.MouseEvent<HTMLElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="/projects/"]');
    if (link) history.replaceState(history.state, '', '#work/' + link.pathname.slice('/projects/'.length));
  };

  return (
    <main className="home-page">
      <EntryPrelude content={homeContent.entry} />
      <div ref={cursorRef} className="cursor" aria-hidden="true"><span /></div>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="LJH 首页"><SiteMark /></a>
        <p>{homeContent.header.practice}<br />{homeContent.header.locationYear}</p>
        <p className="local-time">{homeContent.header.discipline}</p>
        <button ref={menuButton} aria-expanded={menuOpen} aria-controls="site-menu" className="menu-button" onClick={() => setMenuOpen(true)} aria-label="打开菜单"><i /><i /></button>
      </header>

      <aside role="dialog" aria-label="网站导航" aria-modal="true" ref={menuRef} id="site-menu" inert={!menuOpen} data-lenis-prevent className={`menu-panel ${menuOpen ? 'is-open' : ''}`} aria-hidden={!menuOpen}>
        <button onClick={() => setMenuOpen(false)} aria-label="关闭菜单">{menuContent.closeLabel}</button>
        <nav>{menuContent.items.map((item, i) => <a key={item.label} href={item.href} onClick={() => setMenuOpen(false)}><span>0{i + 1}</span>{item.label}</a>)}</nav>
        <p>{menuContent.footer}</p>
      </aside>

      <div className="intro-sequence">
      <div className="intro-continuous-scene"><LjhScene words={homeContent.sceneWords} /><div className="scanlines" /></div>
      <section className="hero-scroll" id="top" ref={heroRef}>
        <div className="hero-stage">
          <div className="target target-a">[</div><div className="target target-b">]</div>
          <div className="hero-chapters">
            {chapters.map((chapter, i) => <div className={`hero-chapter ${i === 0 ? 'intro-manifesto' : ''} ${chapter.layout !== 'statement' ? `glyph-copy-chapter ${chapter.layout}-chapter` : ''}`} key={chapter.tag} ref={el => { chapterRefs.current[i] = el; }}>
              <p className="chapter-tag">{chapter.tag}</p><h1>{chapter.title}</h1>{chapter.copy && <p className="chapter-copy">{chapter.copy}</p>}
            </div>)}
          </div>
          <div className="stage-foot">{homeContent.stageFooter.map(item => <span key={item}>{item}</span>)}</div>
        </div>
      </section>

      <section className="profile-section" id="profile" ref={profileRef}>
        <div className="profile-head">{profileContent.header.map(item => <span key={item}>{item}</span>)}</div>
        <ProfileBooks />
      </section>
      </div>

      <section className="gallery-scroll" id="work" ref={galleryRef} onClickCapture={rememberProject}>
        <MobileProjectSwiper projects={works} />
        <div className="gallery-stage" style={{ '--gallery-light': lightFor(works[currentWork]) } as React.CSSProperties}>
          <div className="gallery-light" aria-hidden="true" />
          <ProjectCarouselScene projects={works} />
          <div className="gallery-backdrop" aria-hidden="true"><div className="gallery-backdrop-track">{Array.from({ length: 12 }, (_, i) => <span key={i}>{homeContent.gallery.marquee}</span>)}</div></div>
          <div className="gallery-head"><span>{homeContent.gallery.heading}</span><span>{homeContent.gallery.interaction}</span><span>({String(works.length).padStart(2,'0')})</span></div>
          <div className="card-space">
            {works.map((work, i) => <article className="project-card" key={work.no} ref={el => { cardRefs.current[i] = el; }}>
              <a style={{ '--cover': `url("${work.image}")` } as React.CSSProperties} className="project-card-link" href={`/projects/${work.slug}`} aria-label={`查看 ${work.fullTitle} 项目详情`} />
              <div className="card-label"><span>{work.no}</span><div><h2>{work.title}</h2><p>{work.en}</p></div><small>{work.type}</small></div>
            </article>)}
          </div>
          <button className="gallery-side is-prev" type="button" disabled={currentWork === 0}
            aria-label="上一件作品" onClick={() => jumpTo.current(currentWork - 1)}><span>←</span></button>
          <button className="gallery-side is-next" type="button" disabled={currentWork === works.length - 1}
            aria-label="下一件作品" onClick={() => jumpTo.current(currentWork + 1)}><span>→</span></button>
          <ProjectIndex projects={works} current={currentWork} select={index => jumpTo.current(index)} />
          <div className="gallery-progress"><i /><span>{homeContent.gallery.progress}</span></div>
        </div>
      </section>
      <div ref={contactRef}>
        <ContactClient embedded />
      </div>
    </main>
  );
}
