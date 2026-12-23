// An art picture that loads the copy matching its size on screen, so the browser
// never has to shrink a large file in one rough step.
import { useLayoutEffect, useRef, useState } from 'react';
import { sized } from '../lib/artSizes.js';

export default function Pic({ src, ...rest }) {
  const ref = useRef(null);
  const [px, setPx] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    // screen pixels, only ever going up, so a resize never swaps in a smaller copy
    const measure = () => el.offsetWidth && setPx((p) => Math.max(p, Math.round(el.offsetWidth * (window.devicePixelRatio || 1))));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => (ro.disconnect(), window.removeEventListener('resize', measure));
  }, []);

  return <img ref={ref} {...rest} src={px ? sized(src, px) : undefined} />;
}
