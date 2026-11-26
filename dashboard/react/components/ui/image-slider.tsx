import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";

interface ImageSliderProps {
  images: string[];
  interval?: number;
}

export function ImageSlider({ images, interval = 4500 }: ImageSliderProps) {
  const [current, setCurrent] = React.useState(0);

  React.useEffect(() => {
    if (images.length <= 1) return;
    const timer = window.setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, interval);
    return () => window.clearInterval(timer);
  }, [images.length, interval]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#E8D7D2]">
      <AnimatePresence initial={false}>
        <motion.img
          key={current}
          src={images[current]}
          alt={`KALEROSE floral collection ${current + 1}`}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </AnimatePresence>

      <div className="absolute inset-0 bg-gradient-to-t from-[#34201C]/65 via-transparent to-transparent" />

      <div style={{ color: "#FFF5E9", textShadow: "0 2px 12px rgba(0,0,0,0.7)" }} className="absolute bottom-14 left-10 right-10 text-[#FFF5E9] [text-shadow:0_2px_12px_rgba(0,0,0,0.65)]">
        <p style={{ color: "#FFF5E9" }} className="mb-2 text-xs uppercase tracking-[0.35em]">
          KALEROSE FLOWER STUDIO
        </p>
        <h2 style={{ color: "#FFF5E9" }} className="font-serif text-4xl leading-tight">
          Every bloom tells a story.
        </h2>
        <p style={{ color: "#FFF5E9" }} className="mt-3 text-sm">
          Thoughtfully arranged, beautifully remembered.
        </p>
      </div>

      <div className="absolute bottom-5 left-10 flex gap-2">
        {images.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setCurrent(index)}
            aria-label={`Go to flower image ${index + 1}`}
            className={`h-2 rounded-full transition-all ${
              current === index ? "w-7 bg-white" : "w-2 bg-white/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
