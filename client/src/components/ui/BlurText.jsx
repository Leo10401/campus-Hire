import { motion } from 'framer-motion';

export default function BlurText({
  text,
  className = '',
  delayStep = 0.06,
  initialDelay = 0,
}) {
  const words = text.split(' ');

  return (
    <span className={className}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{
            type: 'spring',
            stiffness: 220,
            damping: 26,
            delay: initialDelay + idx * delayStep,
          }}
          className="inline-block mr-[0.26em] last:mr-0"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}
