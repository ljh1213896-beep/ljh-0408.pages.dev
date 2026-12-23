import { useEffect, useState, type RefObject } from 'react';
import { WebGLRenderer } from 'three';

// Do not allocate a context for display:none galleries or distant sections.
export function useSceneReady(hostRef: RefObject<HTMLElement | null>) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || !entry.boundingClientRect.width) return;
      observer.disconnect();
      setReady(true);
    }, { rootMargin: '320px' });
    observer.observe(host);
    return () => observer.disconnect();
  }, [hostRef]);
  return ready;
}

export function createRenderer(host: HTMLElement) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'high-performance' });
  host.classList.toggle('no-webgl', !context);
  return context ? new WebGLRenderer({ canvas, context, alpha: true }) : null;
}

export function observeScene(host: HTMLElement, render: FrameRequestCallback, pause?: () => void) {
  let visible = false;
  let frame = 0;
  const draw = (time: number) => {
    render(time);
    frame = requestAnimationFrame(draw);
  };
  const update = () => {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    else pause?.();
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.boundingClientRect.width > 0;
    update();
  });
  observer.observe(host);
  document.addEventListener('visibilitychange', update);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    document.removeEventListener('visibilitychange', update);
  };
}
