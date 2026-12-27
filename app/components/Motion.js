import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, spring, useIsPresent, useReducedMotion } from "motion/react";
import Ola from "ola";

const glide = { type: "spring", stiffness: 380, damping: 32 };

export function Indicator({ id }) {
  return <motion.span aria-hidden="true" className="active-mark" layoutId={id} transition={glide} />;
}

function Frame({ children, className }) {
  const present = useIsPresent();
  return (
    <motion.div
      inert={!present}
      className={className}
      initial={{ opacity: 0, y: 7 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4, transition: { duration: 0.08 } }}
      transition={{ duration: 0.18, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

export function Step({ id, children, className }) {
  const reduced = useReducedMotion();
  if (reduced) return <div key={id} className={className}>{children}</div>;
  return (
    <AnimatePresence initial={false} mode="wait">
      <Frame key={id} className={className}>{children}</Frame>
    </AnimatePresence>
  );
}

export function Readout({ value }) {
  const reduced = useReducedMotion();
  const [number, setNumber] = useState(0);
  useEffect(() => {
    if (reduced || !value) return;
    // Ola interpolates elapsed time. Clamp spring overshoot to the earned score.
    const elapsed = Ola(0, 260);
    const counter = spring({ ...glide, keyframes: [0, value] });
    elapsed.value = 260;
    let frame;
    function tick() {
      const time = elapsed.value;
      setNumber(time >= 260 ? value : Math.min(value, Math.round(counter.next(time).value)));
      if (time < 260) frame = requestAnimationFrame(tick);
    }
    tick();
    return () => cancelAnimationFrame(frame);
  }, [value, reduced]);
  return reduced || !value ? value : number;
}

export function useStrokeEntrance(selector, revision) {
  const ref = useRef(null);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;
    const svg = ref.current;
    let animation;
    let disposed = false;
    function reset() {
      disposed = true;
      animation?.revert();
    }
    media.addEventListener("change", reset);
    import("animejs").then(({ animate, svg: drawing }) => {
      if (disposed) return;
      const paths = [...svg.querySelectorAll(selector)].filter((path) => path.getTotalLength());
      if (!paths.length) return;
      animation = animate(drawing.createDrawable(paths, 0, 1), {
        draw: ["0 0", "0 1"],
        duration: 260,
        ease: "outQuad",
      });
    });
    return () => {
      media.removeEventListener("change", reset);
      reset();
    };
  }, [selector, revision]);
  return ref;
}
