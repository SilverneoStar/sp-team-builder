// A titled container for a long list: a swipeable carousel by default, with a
// button to open the whole list as a grid. Short lists that fit show as they are.
import { startTransition, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { load, save } from '../lib/storage.js';

// Cards drawn at once; the rest follow without blocking the page.
const FIRST = 8;

/**
 * id: remembers "Show all" for this list. rows / phoneRows: rows in the carousel.
 * width: about how wide a card should be; cards stretch or shrink a little to fill the row. start: index of the card to open on.
 */
export default function Shelf({
  id,
  title,
  note,
  items,
  render,
  rows = 1,
  phoneRows = 1,
  width = 270,
  start = 0,
  first = FIRST,
  className = '',
}) {
  const [all, setAll] = useState(() => load(`shelf:${id}`, false));
  const [pos, setPos] = useState({ from: 1, to: 1, prev: false, next: false });
  const track = useRef(null);
  const frame = useRef(0);
  const [full, setFull] = useState(start > 0 || items.length <= first);
  useEffect(() => {
    if (!full) startTransition(() => setFull(true));
  }, [full]);
  // Kept while only the position changes, so swiping never redraws the cards.
  const cards = useMemo(() => (full ? items : items.slice(0, first)).map(render), [items, render, full, first]);
  const sig = items.map((x) => x.id ?? x.name ?? x).join('|');

  // Fit a whole number of cards across, so none is cut off at the edge.
  const fit = () => {
    const t = track.current;
    if (!t || all) return;
    const gap = parseFloat(getComputedStyle(t).columnGap) || 0;
    t.style.setProperty('--n', Math.max(1, Math.floor((t.clientWidth + gap) / (width * 0.9 + gap))));
  };
  useLayoutEffect(fit, [all, width]); // eslint-disable-line react-hooks/exhaustive-deps

  const measure = () => {
    const t = track.current;
    if (!t) return;
    const box = t.getBoundingClientRect();
    const seen = [...t.children]
      .map((el, i) => [i + 1, el.getBoundingClientRect()])
      .filter(([, r]) => r.left > box.left - r.width / 2 && r.right < box.right + r.width / 2);
    const now = {
      from: seen[0]?.[0] ?? 1,
      to: seen[seen.length - 1]?.[0] ?? 1,
      prev: t.scrollLeft > 4,
      next: t.scrollLeft + t.clientWidth < t.scrollWidth - 4,
    };
    setPos((old) => (Object.keys(now).every((k) => old[k] === now[k]) ? old : now));
  };
  // at most once per frame while swiping
  const onScroll = () => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(measure);
  };
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  useEffect(() => {
    if (all) return undefined;
    const t = track.current;
    if (!t) return undefined;
    const first = t.children[start];
    t.scrollLeft = start && first ? first.offsetLeft - t.offsetLeft : 0;
    measure();
    const ro = new ResizeObserver(() => (fit(), measure()));
    ro.observe(t);
    return () => ro.disconnect();
  }, [sig, all]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (full && !all) measure();
  }, [full]); // eslint-disable-line react-hooks/exhaustive-deps

  // one full view at a time
  const go = (dir) => {
    const t = track.current;
    t?.scrollBy({ left: dir * (t.clientWidth + (parseFloat(getComputedStyle(t).columnGap) || 0)), behavior: 'smooth' });
  };
  const toggle = () => (save(`shelf:${id}`, !all), setAll(!all));
  if (!items.length) return null;
  const moves = pos.prev || pos.next;

  return (
    <section className={`box shelf ${className}`} aria-label={typeof title === 'string' ? title : undefined}>
      <div className="shelf__head">
        <h2 className="shelf__title">
          {title} <small>{note ?? items.length}</small>
        </h2>
        {(moves || all) && (
          <div className="shelf__tools">
            {!all && (
              <>
                <span className="shelf__pos" aria-live="polite">
                  {pos.from === pos.to ? pos.from : `${pos.from}–${pos.to}`} / {items.length}
                </span>
                <button className="shelf__btn" aria-label="Previous" disabled={!pos.prev} onClick={() => go(-1)}>
                  ‹
                </button>
                <button className="shelf__btn" aria-label="Next" disabled={!pos.next} onClick={() => go(1)}>
                  ›
                </button>
              </>
            )}
            <button className="shelf__all" aria-pressed={all} onClick={toggle}>
              {all ? 'Carousel' : 'Show all'}
            </button>
          </div>
        )}
      </div>
      <div
        ref={track}
        className={all ? 'shelf__grid' : 'shelf__track'}
        style={{
          '--w': `${width}px`,
          '--rows': Math.min(rows, Math.ceil(items.length / 4)),
          '--prows': Math.min(phoneRows, Math.ceil(items.length / 2)),
        }}
        tabIndex={!all && moves ? 0 : undefined}
        onScroll={all ? undefined : onScroll}
      >
        {cards}
      </div>
    </section>
  );
}

/** One shelf per group, in the order the groups first appear. */
export function Shelves({ id, items, groupBy, title, ...rest }) {
  if (!groupBy) return <Shelf id={id} title={title} items={items} {...rest} />;
  const groups = new Map();
  items.forEach((x) => {
    const k = groupBy(x);
    groups.set(k, [...(groups.get(k) ?? []), x]);
  });
  return [...groups].map(([k, list], i) => (
    <Shelf key={k} first={i ? 2 : FIRST} id={`${id}:${k}`} title={k} items={list} {...rest} />
  ));
}
