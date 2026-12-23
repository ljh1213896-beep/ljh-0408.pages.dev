'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { profileContent as person } from './siteContent';

const books = ['教育与荣誉', '学术与实践'];

function Education() {
  const { education } = person;
  return <>
    <div className="room-info-section">
      <span>教育背景　Education</span>
      <div className="room-education">
        <b>{education.school}</b><b>{education.major}</b><small>{education.period}</small>
        <p>{education.score}</p><p>{education.ranking}</p>
      </div>
    </div>
    <div className="room-info-section">
      <span>荣誉奖项　Honors</span>
      <ul className="room-simple-list">
        {person.honors.map(item => <li key={item.year + item.title} className={item.title === '国家奖学金' ? 'highlight' : ''}>
          <time>{item.year}</time><b>{item.title}</b>
        </li>)}
      </ul>
    </div>
    <div className="room-info-section">
      <span>软件技能　Skills</span>
      <div className="room-skills">{person.skills.map(skill => <b key={skill}>{skill}</b>)}</div>
    </div>
    <div className="room-info-section">
      <span>校园经历　Campus Experiences</span>
      <ul className="room-simple-list">{person.campusExperiences.map(item =>
        <li key={item.year + item.title}><time>{item.year}</time><b>{item.title}</b></li>)}</ul>
    </div>
  </>;
}

function Practice() {
  return <>
    <div className="room-info-section">
      <span>学术经历　Academic Experience</span>
      <ul className="room-award-list">{person.academicAwards.map(item =>
        <li key={item.title + item.award}><b>{item.title}</b>
          <em className={item.award === '一等奖' ? 'highlight' : ''}>{item.award}</em>
        </li>)}</ul>
    </div>
    <div className="room-info-section room-practice">
      <span>科研与实践经历　Research &amp; Practice</span>
      <ul>{person.practice.map(item =>
        <li key={item.title}><b>{item.title}</b><em>{item.role}</em><p>{item.description}</p></li>)}</ul>
    </div>
  </>;
}

function Resume() {
  return <a className="resume-link" download="李建华-设计简历.pdf" href="/profile/li-jianhua-cv.pdf">下载简历 <span>PDF ↓</span></a>;
}

export default function ProfileBooks() {
  const [active, setActive] = useState(-1);
  const [canScroll, setCanScroll] = useState(false);
  const pages = useRef<(HTMLDivElement | null)[]>([]);
  const offsets = useRef([0, 0]);
  const timer = useRef<number | undefined>(undefined);
  const zone = useRef(-1);
  const reachedCenter = useRef(false);

  function show(index: number) {
    window.clearTimeout(timer.current);
    reachedCenter.current = false;
    if (index === -1) offsets.current = [0, 0];
    setActive(index);
  }

  useEffect(() => {
    const reset = () => {
      if (zone.current === -1 && active === -1) return;
      zone.current = -1;
      show(-1);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') show(-1);
    };
    window.addEventListener('keydown', escape);
    window.addEventListener('scroll', reset);
    window.addEventListener('resize', reset);
    window.addEventListener('blur', reset);
    window.addEventListener('hashchange', reset);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener('keydown', escape);
      window.removeEventListener('scroll', reset);
      window.removeEventListener('resize', reset);
      window.removeEventListener('blur', reset);
      window.removeEventListener('hashchange', reset);
    };
  }, [active]);

  useLayoutEffect(() => {
    pages.current.forEach((page, i) => {
      if (page && i !== active) page.scrollTop = 0;
    });
    const sheet = pages.current[active];
    if (!sheet) return;
    // The expanding wall gets shorter as it turns. Restore the saved position
    // as soon as there is enough scroll range for it.
    let applied = -1;
    const measure = () => {
      sheet.scrollTop = offsets.current[active];
      applied = sheet.scrollTop;
      setCanScroll(sheet.scrollHeight - sheet.clientHeight - sheet.scrollTop > 2);
    };
    const remember = () => {
      const remaining = sheet.scrollHeight - sheet.clientHeight - sheet.scrollTop;
      if (sheet.scrollTop !== applied) {
        offsets.current[active] = sheet.scrollTop;
        applied = -1;
      }
      setCanScroll(remaining > 2);
    };
    const observer = new ResizeObserver(measure);
    measure();
    observer.observe(sheet);
    sheet.addEventListener('scroll', remember);
    return () => {
      observer.disconnect();
      sheet.removeEventListener('scroll', remember);
    };
  }, [active]);

  // Only pointer motion across the fixed room can change sides. The animated
  // sheets pass under the pointer without triggering enter/leave feedback.
  function track(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || event.buttons || window.innerWidth <= 1000) return;
    const room = event.currentTarget.getBoundingClientRect();
    if (Math.abs(room.bottom - window.innerHeight) > 4) return;
    const x = (event.clientX - room.left) / room.width;
    const y = event.clientY - room.top;
    const edge = active < 0 ? .30 : .21;
    const center = x >= edge && x <= 1 - edge;
    const next = y > room.height - 12 || (y < 46 && !center) ? -1 : center ? 2 : x < .5 ? 0 : 1;
    if (zone.current === next) return;
    zone.current = next;
    window.clearTimeout(timer.current);
    if (next === 2) {
      reachedCenter.current = active >= 0;
      return;
    }
    if (next === active && !reachedCenter.current) return;
    const target = next === active ? -1 : next;
    timer.current = window.setTimeout(() => show(target), active < 0 ? 120 : 200);
  }

  function wall(index: number) {
    const reading = active === index;
    return <aside className={'profile-wall profile-wall-' + (index ? 'right' : 'left') + (reading ? ' is-reading' : '')}>
      <button type="button" className="book-trigger" aria-label={books[index]}
        aria-expanded={reading} aria-controls={'profile-book-' + index}
        onClick={event => {
          show(reading ? -1 : index);
          if (!reading && event.detail === 0) pages.current[index]?.focus({ preventScroll: true });
        }} />
      <div id={'profile-book-' + index} className="profile-wall-inner" role="region"
        aria-label={books[index]} tabIndex={reading ? 0 : -1} data-lenis-prevent={reading || undefined}
        ref={el => { pages.current[index] = el; }}>
        {index ? <Practice /> : <Education />}
      </div>
    </aside>;
  }

  return (
    <div className={'profile-room-content' + (active >= 0 ? ' has-book' : '')}
      onPointerMove={track}
      onPointerLeave={event => {
        if (event.pointerType === 'mouse') {
          zone.current = -1;
          show(-1);
        }
      }}
      onClick={event => { if (event.target === event.currentTarget) show(-1); }}>
      {wall(0)}
      <div className="profile-wall profile-wall-back" inert={active >= 0}>
        <div className="profile-back-card">
          <figure className="profile-portrait">
            <img src={person.portrait} alt={person.name + '个人肖像'} />
            <figcaption>{person.portraitCaption}</figcaption>
          </figure>
          <div className="profile-intro">
            <div className="profile-name"><p>{person.name}</p><h2>{person.nameEnglish}</h2></div>
            <p className="profile-role">{person.role}</p>
            <p>{person.introduction}</p>
            <p className="profile-intro-en">{person.introductionEnglish}</p>
            <Resume />
          </div>
        </div>
      </div>
      {wall(1)}
      {active >= 0 && <div className="book-tools">
        {canScroll && <span>滚动阅读 ↓</span>}
        <button type="button" onClick={() => show(-1)}>收起　×</button>
      </div>}
    </div>
  );
}
