import { motion, useReducedMotion } from 'framer-motion';
import { useMemo } from 'react';

const PARTICLE_COUNT = 24;

function generateParticles() {
  return Array.from({ length: PARTICLE_COUNT }).map((_, index) => ({
    id: index,
    size: 60 + Math.random() * 80,
    top: Math.random() * 90,
    left: Math.random() * 90,
    delay: Math.random() * 6,
    duration: 10 + Math.random() * 12
  }));
}

export default function ParticleBackground() {
  const shouldReduce = useReducedMotion();
  const particles = useMemo(() => generateParticles(), []);

  return (
    <div
      aria-hidden
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        maskImage: 'radial-gradient(circle at center, rgba(0,0,0,0.8), transparent 80%)'
      }}
    >
      {particles.map((particle) => (
        <motion.span
          key={particle.id}
          style={{
            position: 'absolute',
            width: particle.size,
            height: particle.size,
            top: `${particle.top}%`,
            left: `${particle.left}%`,
            borderRadius: '50%',
            background:
              'radial-gradient(circle at 30% 30%, rgba(95, 204, 255, 0.55), rgba(79, 177, 255, 0))',
            filter: 'blur(0.3px)'
          }}
          initial={{ opacity: 0.08, scale: 0.9 }}
          animate={
            shouldReduce
              ? { opacity: 0.08 }
              : {
                  opacity: [0.04, 0.16, 0.08],
                  scale: [0.9, 1.1, 0.95],
                  rotate: [0, 12, -6]
                }
          }
          transition={{
            repeat: shouldReduce ? 0 : Infinity,
            repeatType: 'mirror',
            duration: shouldReduce ? 0 : particle.duration,
            delay: shouldReduce ? 0 : particle.delay,
            ease: 'easeInOut'
          }}
        />
      ))}
    </div>
  );
}
