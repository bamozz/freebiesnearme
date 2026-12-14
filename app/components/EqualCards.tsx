'use client';

import { useEffect } from 'react';

// Gives every event card on the page the height of the tallest closed one.
// A card whose dates are opened grows on its own. Without JavaScript the cards
// in a row still match through CSS.
export default function EqualCards() {
  useEffect(() => {
    const root = document.documentElement;
    let width = 0;
    const run = () => {
      root.style.setProperty('--hub-card-h', '0px');
      const cards = [...document.querySelectorAll<HTMLElement>('.hub-list > .card')];
      // Natural height, not the height a taller neighbour stretches it to.
      cards.forEach((c) => (c.style.alignSelf = 'start'));
      const h = Math.max(0, ...cards.filter((c) => !c.querySelector('details[open]')).map((c) => c.offsetHeight));
      cards.forEach((c) => (c.style.alignSelf = ''));
      root.style.setProperty('--hub-card-h', `${h}px`);
    };
    const onResize = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      run();
    };
    onResize();
    document.fonts?.ready.then(run);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      root.style.removeProperty('--hub-card-h');
    };
  }, []);
  return null;
}
