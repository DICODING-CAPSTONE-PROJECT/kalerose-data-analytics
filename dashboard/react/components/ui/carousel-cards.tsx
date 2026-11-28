import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/** Design reference: Carousel Cards by Dorian Baffier, Kokonut UI (MIT). */
export function CarouselCards({ label, summary, action, children }: {
  label: string;
  summary?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  const track = useRef<HTMLDivElement>(null);
  const [bounds, setBounds] = useState({ start: true, end: true });

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const update = () => {
      const start = element.scrollLeft < 2;
      const end = element.scrollLeft + element.clientWidth >= element.scrollWidth - 2;
      setBounds(current => current.start === start && current.end === end ? current : { start, end });
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    element.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, []);

  const move = (direction: -1 | 1) => {
    const element = track.current;
    if (!element) return;
    const first = element.firstElementChild?.firstElementChild;
    const step = (first?.getBoundingClientRect().width ?? element.clientWidth) + 12;
    const distance = Math.max(1, Math.floor(element.clientWidth / step)) * step;
    element.scrollBy({
      left: direction * distance,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <section className="min-w-0 space-y-3" aria-labelledby={id + "-title"}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id={id + "-title"} className="catalog-heading">{label}</h2>
          {summary && <p>{summary}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {action}
          <button type="button" className="icon-button disabled:opacity-35" aria-label={`Geser ${label} ke kiri`}
            aria-controls={id} disabled={bounds.start} onClick={() => move(-1)}>
            <ChevronLeft size={19} aria-hidden="true" />
          </button>
          <button type="button" className="icon-button disabled:opacity-35" aria-label={`Geser ${label} ke kanan`}
            aria-controls={id} disabled={bounds.end} onClick={() => move(1)}>
            <ChevronRight size={19} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div
        id={id} ref={track} tabIndex={0} role="group" aria-label={`Karusel ${label}`}
        className="catalog-track snap-x snap-mandatory overflow-x-auto pb-3"
        onKeyDown={event => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <div className="flex w-max gap-3">{children}</div>
      </div>
    </section>
  );
}
