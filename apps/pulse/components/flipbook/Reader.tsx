import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  File,
  LayoutGrid,
  Maximize,
  Minimize,
  Minus,
  Plus,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { pageAtStop, pageFromHash, spread, type Book } from "../../lib/flipbook";
import Spread from "./Spread";

function Thumbnail({ book, number }: { book: Book; number: number }) {
  const node = useRef<HTMLSpanElement>(null);
  const [src, setSrc] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      book
        .page(number, controller.signal, true)
        .then((page) => {
          if (!controller.signal.aborted) setSrc(page.image);
        })
        .catch(() => {
          /* The numbered button still works without an image. */
        });
    });
    observer.observe(node.current!);
    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, [book, number]);
  return <span ref={node}>{src && <img src={src} alt="" />}</span>;
}

function Thumbnails({
  book,
  first,
  last,
  go,
  close,
}: {
  book: Book;
  first: number;
  last: number;
  go: (page: number) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    node.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "center" });
    return () => node.close();
  }, []);
  return (
    <dialog
      className="folio-grid"
      ref={dialog}
      aria-label="Page thumbnails"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div>
        <header>
          Pages
          <button onClick={close} aria-label="Close thumbnails">
            <X />
          </button>
        </header>
        <section>
          {Array.from({ length: book.count }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              aria-label={`Go to page ${n}`}
              aria-current={n >= first && n <= last ? "page" : undefined}
              onClick={() => {
                go(n);
                close();
              }}
            >
              <Thumbnail book={book} number={n} />
              {n}
            </button>
          ))}
        </section>
      </div>
    </dialog>
  );
}

function PageNumber({
  first,
  last,
  count,
  go,
}: {
  first: number;
  last: number;
  count: number;
  go: (page: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const range = first === last ? String(first) : first + "–" + last;
  return (
    <div className="folio-position">
      <input
        type="text"
        inputMode="numeric"
        aria-label="Go to page"
        title="Go to page"
        style={{ width: Math.max(4, range.length + 2) + "ch" }}
        value={draft ?? range}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setDraft(e.target.value.replace(/\D/g, ""))}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") {
            setDraft(null);
            e.currentTarget.value = "";
            e.currentTarget.blur();
          }
        }}
        onBlur={(e) => {
          const target = Number(e.target.value);
          if (target >= 1 && target <= count) go(target);
          setDraft(null);
        }}
      />
      <span>/</span> {count}
      <span className="folio-sr" aria-live="polite">
        {range} of {count}
      </span>
    </div>
  );
}

export default function Reader({ book }: { book: Book }) {
  const [page, setPage] = useState<number | null>(null);
  const [single, setSingle] = useState(false);
  const [grid, setGrid] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [full, setFull] = useState(false);
  const count = book.count;
  const { first, last } = spread(page ?? 1, count, single);
  const previous = Math.max(1, first - (single ? 1 : 2));
  const stop = single ? first - 1 : Math.floor(first / 2);
  const maxStop = single ? count - 1 : Math.floor(count / 2);

  useEffect(() => {
    const open = () => setPage(pageFromHash(window.location.hash, count));
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [count]);

  // Preserve the plain cover URL and avoid a browser history entry on every turn.
  useEffect(() => {
    if (page === null) return;
    const hash = "#page/" + page;
    if (location.hash !== hash && (page !== 1 || location.hash)) {
      window.history.replaceState(window.history.state, "", hash);
    }
  }, [page]);

  useEffect(() => {
    const narrow = matchMedia("(max-width: 720px)");
    const resize = () => setSingle(narrow.matches);
    const fullscreen = () => setFull(Boolean(document.fullscreenElement));
    resize();
    fullscreen();
    narrow.addEventListener("change", resize);
    document.addEventListener("fullscreenchange", fullscreen);
    return () => {
      narrow.removeEventListener("change", resize);
      document.removeEventListener("fullscreenchange", fullscreen);
    };
  }, []);

  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        grid ||
        e.target instanceof HTMLInputElement ||
        document.querySelector("dialog[open]") ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey
      )
        return;
      switch (e.key) {
        case "ArrowLeft":
        case "PageUp":
          setPage(previous);
          break;
        case "ArrowRight":
        case "PageDown":
          setPage(Math.min(count, last + 1));
          break;
        case "Home":
          setPage(1);
          break;
        case "End":
          setPage(count);
          break;
        case "Escape":
          setZoom(100);
          setFull(false);
          break;
        default:
          return;
      }
      e.preventDefault();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [grid, previous, last, count]);

  async function fullscreen() {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (full) setFull(false);
    else {
      try {
        await document.documentElement.requestFullscreen();
      } catch {
        setFull(true);
      } // Distraction-free view in browsers without fullscreen.
    }
  }

  const viewTitle = single ? "Two-page view" : "Single-page view";
  const fullTitle = full ? "Exit fullscreen" : "Fullscreen";
  return (
    <main className={`folio${full ? " folio-full" : ""}`}>
      <header className="folio-top">
        <div className="folio-brand">
          <svg viewBox="0 0 36 34" fill="currentColor" aria-hidden="true">
            <path d="M1 5Q10 5 16.5 10V32Q9 27 1 27Z" />
            <path d="M19 10Q26 5 35 5V27Q26 27 19 32Z" />
            <path d="M18 8Q14 4 9 3V0Q15 1 18 4Q23 1 28 0V3Q22 4 18 8" />
          </svg>
          Sunset Pulse
        </div>
        <span className="folio-name" title={book.name}>{book.name}</span>
        <nav className="folio-tools" aria-label="Reader controls">
          <button title="Page thumbnails" aria-label="Page thumbnails" onClick={() => setGrid(true)}>
            <LayoutGrid />
          </button>
          <i />
          <button
            title="Zoom out"
            aria-label="Zoom out"
            disabled={zoom <= 50}
            onClick={() => setZoom(zoom - 25)}
          >
            <Minus />
          </button>
          <button
            className="folio-percent"
            title="Fit to screen"
            aria-label="Fit to screen"
            onClick={() => setZoom(100)}
          >
            {zoom}%
          </button>
          <button
            title="Zoom in"
            aria-label="Zoom in"
            disabled={zoom >= 300}
            onClick={() => setZoom(zoom + 25)}
          >
            <Plus />
          </button>
          <i />
          <button
            title={viewTitle}
            aria-label={viewTitle}
            disabled={count === 1}
            className={single ? "" : "folio-active"}
            onClick={() => setSingle(!single)}
          >
            {single ? <File /> : <BookOpen />}
          </button>
          <button title={fullTitle} aria-label={fullTitle} onClick={fullscreen}>
            {full ? <Minimize /> : <Maximize />}
          </button>
        </nav>
      </header>
      {page !== null && (
        <>
          <section className="folio-stage" aria-label="Flipbook">
            <Spread
              book={book}
              first={first}
              last={last}
              single={single}
              zoom={zoom}
              go={setPage}
            />
            <button
              className="folio-arrow folio-prev"
              aria-label="Previous page"
              title="Previous page (←)"
              disabled={first === 1}
              onClick={() => setPage(previous)}
            >
              <ChevronLeft />
            </button>
            <button
              className="folio-arrow folio-next"
              aria-label="Next page"
              title="Next page (→)"
              disabled={last === count}
              onClick={() => setPage(last + 1)}
            >
              <ChevronRight />
            </button>
          </section>
          <footer className="folio-progress">
            {maxStop > 0 && (
              <input
                type="range"
                aria-label="Browse pages"
                aria-valuetext={first === last ? "Page " + first : "Pages " + first + " to " + last}
                min={0}
                max={maxStop}
                value={stop}
                onChange={(event) => setPage(pageAtStop(event.currentTarget.valueAsNumber, single))}
              />
            )}
            <PageNumber first={first} last={last} count={count} go={setPage} />
          </footer>
          {grid && (
            <Thumbnails
              book={book}
              first={first}
              last={last}
              go={setPage}
              close={() => setGrid(false)}
            />
          )}
        </>
      )}
    </main>
  );
}
