// An art picture that loads the copy matching its size on screen, so the browser
// never has to shrink a large file in one rough step.
import { useLayoutEffect, useRef, useState } from 'react';
import { sized } from '../lib/artSizes.js';

// One observer for every picture: it reports sizes the browser has already worked
// out, before painting, so a page of 70 cards isn't laid out again to measure them.
const onSize = new WeakMap();
let observer;
const watch = (el, fn) => {
  observer ??= new ResizeObserver((list) => list.forEach((e) => onSize.get(e.target)?.(e.contentRect.width)));
  onSize.set(el, fn);
  observer.observe(el);
  return () => (observer.unobserve(el), onSize.delete(el));
};

export default function Pic({ src, ...rest }) {
  const ref = useRef(null);
  const [px, setPx] = useState(0);

  useLayoutEffect(
    // screen pixels, only ever going up, so a resize never swaps in a smaller copy
    () => watch(ref.current, (w) => w && setPx((p) => Math.max(p, Math.round(w * (window.devicePixelRatio || 1))))),
    [],
  );

  return <img ref={ref} decoding="async" {...rest} src={px ? sized(src, px) : undefined} />;
}
