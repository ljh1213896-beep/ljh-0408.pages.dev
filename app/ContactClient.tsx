'use client';

import { useEffect, useRef, useState } from 'react';
import BrandMarquee from './BrandMarquee';
import SiteMark from './SiteMark';

export default function ContactClient({ embedded = false }: { embedded?: boolean }) {
  // Keep native hash navigation so returning from /contact skips the intro.
  const homeHref = embedded ? '#top' : '/#top';
  const [feedback, setFeedback] = useState('');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copyWechat = async () => {
    try {
      await navigator.clipboard.writeText('15513488747');
      setFeedback('已复制');
    } catch {
      const number = document.querySelector('.contact-row strong');
      if (number) window.getSelection()?.selectAllChildren(number);
      setFeedback('请手动复制');
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFeedback(''), 2600);
  };

  return <div className={`contact-page ${embedded ? 'contact-page-embedded' : ''}`} id={embedded ? 'contact' : undefined}>
    {!embedded && <header className="contact-header">
      <a href={homeHref} className="project-brand" aria-label="LJH 首页"><SiteMark /></a>
      <span>CONTACT / 联系</span>
      <a href={homeHref} aria-label="返回首页">BACK ×</a>
    </header>}

    <section className="contact-hero">
      <div className="contact-grid" aria-hidden="true" />
      <p className="contact-kicker">OPEN TO COLLABORATION · 2026</p>
      <h1>LET&apos;S<br /><em>CREATE</em></h1>
      <p className="contact-intro">让空间、视觉与想法<br />在一次真诚的交流中发生。</p>
      <span className="contact-scroll">SCROLL TO CONNECT ↓</span>
    </section>

    <section className="contact-directory">
      <div className="contact-directory-head"><span>DIRECT CONTACT</span><span>CHENGDU · CHINA</span></div>
      <button type="button" className="contact-row" onClick={copyWechat}>
        <span>01</span><small>WECHAT / 微信</small><strong>15513488747</strong><i aria-live="polite">{feedback || 'COPY ↗'}</i>
      </button>
      <a className="contact-row" href="tel:15513488747">
        <span>02</span><small>PHONE / 手机</small><strong>15513488747</strong><i>CALL ↗</i>
      </a>
      <a className="contact-row" href="mailto:2425527779@qq.com">
        <span>03</span><small>EMAIL / 邮箱</small><strong>2425527779@qq.com</strong><i>WRITE ↗</i>
      </a>
      <div className="contact-brand-inline"><BrandMarquee /></div>
      <div className="contact-end"><span>LJH © 2026</span><a href={homeHref}>RETURN HOME ↑</a></div>
    </section>
  </div>;
}
