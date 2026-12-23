import { motion, useScroll, useSpring } from 'framer-motion';

export default function KineticScrollBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 z-50 h-[3px] origin-left bg-gradient-to-r from-[#1E3A2F] via-[#1F6E4B] to-[#C25E2A] pointer-events-none"
    />
  );
}
