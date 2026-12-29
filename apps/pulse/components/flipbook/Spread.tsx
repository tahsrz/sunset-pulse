import { Link2, LoaderCircle } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { Book, BookPage } from "../../lib/flipbook";

type Sheets = { left?: BookPage; right?: BookPage; single: boolean };
type Turn = { from: Sheets; to: Sheets; forward: boolean };

function Page({
  page,
  side,
  go,
  previous,
  next,
}: {
  page: BookPage;
  side: string;
  go: (n: number) => void;
  previous?: number;
  next?: number;
}) {
  return (
    <div className={`folio-page folio-${side}`} style={{ aspectRatio: page.ratio }}>
      <img draggable={false} alt={`Page ${page.number}`} src={page.image} />
      {previous && (
        <button
          className="folio-hit folio-left-hit"
          aria-label="Turn back"
          style={{ width: next ? "50%" : "100%" }}
          onClick={() => go(previous)}
        />
      )}
      {next && (
        <button
          className="folio-hit folio-right-hit"
          aria-label="Turn forward"
          style={{ width: previous ? "50%" : "100%" }}
          onClick={() => go(next)}
        />
      )}
      {page.links.map(({ left, top, width, height, target, icon }, i) => {
        const props = {
          className: "folio-link",
          children: icon ? (
            <span>
              <Link2 size={15} />
            </span>
          ) : undefined,
          style: {
            left: left * 100 + "%",
            top: top * 100 + "%",
            width: width * 100 + "%",
            height: height * 100 + "%",
          },
        };
        return typeof target === "number" ? (
          <button
            key={i}
            {...props}
            aria-label={`Jump to page ${target}`}
            title={`Page ${target}`}
            onClick={() => go(target)}
          />
        ) : (
          <a
            key={i}
            {...props}
            href={target}
            title={target}
            aria-label={target}
            target="_blank"
            rel="noopener noreferrer"
          />
        );
      })}
    </div>
  );
}

// The outgoing sheet has two faces. The old stationary page stays beneath it
// until the incoming face lands. Covers have an empty slot on the opposite side.
function Leaf({ from, to, forward }: Turn) {
  const front = forward || from.single ? from.right : from.left;
  const back = forward ? to.left : to.right;
  const still = forward ? from.left : from.right;
  return (
    <div
      className={`folio-turn${forward ? "" : " folio-backwards"}${from.single ? " folio-solo" : ""}`}
      aria-hidden="true"
    >
      {still && !from.single && <img className="folio-still" src={still.image} alt="" />}
      <div className="folio-leaf">
        {front && <img src={front.image} alt="" />}
        {back && !from.single && <img className="folio-reverse" src={back.image} alt="" />}
      </div>
    </div>
  );
}

function centerOffset({ left, right }: Sheets) {
  return ((left?.ratio ?? 0) - (right?.ratio ?? 0)) / 2;
}

export default function Spread({
  book,
  first,
  last,
  single,
  zoom,
  go,
}: {
  book: Book;
  first: number;
  last: number;
  single: boolean;
  zoom: number;
  go: (page: number) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [sheets, setSheets] = useState<{ current: Sheets; turn?: Turn }>();
  const [error, setError] = useState(false);

  useLayoutEffect(() => {
    const node = scroller.current!;
    const observer = new ResizeObserver(([entry]) =>
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      }),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setError(false);
    const numbers = first === last ? [first] : [first, last];
    Promise.all(numbers.map((n) => book.page(n, signal)))
      .then(([a, b]) => {
        if (signal.aborted) return;
        const current: Sheets =
          single || first === 1 ? { right: a, single } : { left: a, right: b, single };
        const animate = !matchMedia("(prefers-reduced-motion: reduce)").matches && zoom === 100;
        setSheets((previous) => {
          const from = previous?.current;
          const was = from?.left?.number ?? from?.right?.number;
          if (!from || !was || was === first || from.single !== single || !animate) return { current };
          return { current, turn: { from, to: current, forward: first > was } };
        });
      })
      .catch(() => {
        if (!signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [book, first, last, single, zoom]);

  const { left, right } = sheets?.current ?? {};
  const ratio = (left?.ratio ?? 0) + (right?.ratio ?? 0);
  const margin = size.width <= 692 ? 0 : 42;
  const fit = !single && book.count > 1 && first === last ? ratio * 2 : ratio;
  const height =
    (Math.max(
      0,
      Math.min(size.height - 14, (size.width - margin * 2) / (fit || 1)),
    ) *
      zoom) /
    100;
  const width = ratio * height;
  const turn = sheets?.turn;
  const offset = turn && !single ? centerOffset(turn.from) - centerOffset(turn.to) : 0;
  const displayed = left?.number ?? right?.number;

  useLayoutEffect(() => {
    const node = scroller.current!;
    node.scrollLeft = (node.scrollWidth - node.clientWidth) / 2;
    node.scrollTop = 0;
  }, [width, height, displayed]);

  return (
    <div
      className="folio-scroll"
      ref={scroller}
      onTouchStart={(e) => {
        const start = e.touches[0];
        touch.current =
          e.touches.length === 1 && zoom <= 100
            ? { x: start.clientX, y: start.clientY }
            : null;
      }}
      onTouchEnd={(e) => {
        if (!touch.current) return;
        const dx = e.changedTouches[0].clientX - touch.current.x;
        const dy = e.changedTouches[0].clientY - touch.current.y;
        touch.current = null;
        if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
        if (dx < 0 && last < book.count) go(last + 1);
        if (dx > 0 && first > 1) go(Math.max(1, first - (single ? 1 : 2)));
      }}
    >
      {error ? (
        <p role="alert">This page is unavailable. Refresh the book or request an updated link.</p>
      ) : (
        <>
          {displayed !== first && (
            <div className="folio-wait" role="status" aria-label="Loading page">
              <LoaderCircle className="folio-spin" />
            </div>
          )}
          {sheets && (
            <div
              className={`folio-book${turn ? " folio-turning" : ""}`}
              style={
                {
                  width,
                  height,
                  "--spine": (left?.ratio ?? 0) * height + "px",
                  "--shift": offset * height + "px",
                } as CSSProperties
              }
              onAnimationEnd={(e) => {
                if (e.target === e.currentTarget) setSheets({ current: sheets.current });
              }}
            >
              {left && (
                <Page
                  page={left}
                  side={right ? "left" : "back"}
                  go={go}
                  previous={Math.max(1, left.number - 2)}
                />
              )}
              {right && (
                <Page
                  page={right}
                  side={left ? "right" : "cover"}
                  go={go}
                  previous={single && first > 1 ? first - 1 : undefined}
                  next={last < book.count ? last + 1 : undefined}
                />
              )}
              {turn && <Leaf key={first} {...turn} />}
            </div>
          )}
        </>
      )}
    </div>
  );
}
