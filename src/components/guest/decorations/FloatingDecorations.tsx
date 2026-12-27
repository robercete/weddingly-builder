import { motion } from 'framer-motion';

interface FloatingDecorationsProps {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}

export function FloatingDecorations({
  primaryColor,
  secondaryColor,
  accentColor,
}: FloatingDecorationsProps) {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Top Left Decoration */}
      <motion.div
        className="absolute -top-20 -left-20 w-64 h-64 rounded-full opacity-10 blur-3xl"
        style={{ backgroundColor: primaryColor }}
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 90, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'linear',
        }}
      />

      {/* Top Right Decoration */}
      <motion.div
        className="absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-10 blur-3xl"
        style={{ backgroundColor: secondaryColor }}
        animate={{
          scale: [1, 1.1, 1],
          rotate: [0, -90, 0],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'linear',
        }}
      />

      {/* Middle Left Decoration */}
      <motion.div
        className="absolute top-1/3 -left-40 w-80 h-80 rounded-full opacity-10 blur-3xl"
        style={{ backgroundColor: accentColor }}
        animate={{
          scale: [1, 1.15, 1],
          y: [0, 50, 0],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: 'linear',
        }}
      />

      {/* Middle Right Decoration */}
      <motion.div
        className="absolute top-1/2 -right-40 w-72 h-72 rounded-full opacity-10 blur-3xl"
        style={{ backgroundColor: primaryColor }}
        animate={{
          scale: [1, 1.2, 1],
          y: [0, -50, 0],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: 'linear',
        }}
      />

      {/* Bottom Left Decoration */}
      <motion.div
        className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-10 blur-3xl"
        style={{ backgroundColor: secondaryColor }}
        animate={{
          scale: [1, 1.1, 1],
          rotate: [0, 180, 0],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: 'linear',
        }}
      />

      {/* Bottom Right Decoration */}
      <motion.div
        className="absolute -bottom-32 -right-32 w-80 h-80 rounded-full opacity-10 blur-3xl"
        style={{ backgroundColor: accentColor }}
        animate={{
          scale: [1, 1.15, 1],
          rotate: [0, -180, 0],
        }}
        transition={{
          duration: 28,
          repeat: Infinity,
          ease: 'linear',
        }}
      />

      {/* Small floating circles scattered organically */}
      {[
        { left: '8%', top: '14%', size: 'w-3 h-3', y: -26, x: 8, duration: 5.2, delay: 0.1 },
        { left: '24%', top: '72%', size: 'w-2.5 h-2.5', y: -32, x: -6, duration: 6.4, delay: 1.2 },
        { left: '41%', top: '18%', size: 'w-2 h-2', y: -22, x: 10, duration: 4.8, delay: 0.7 },
        { left: '63%', top: '84%', size: 'w-3.5 h-3.5', y: -28, x: -10, duration: 7.1, delay: 0.4 },
        { left: '78%', top: '26%', size: 'w-3 h-3', y: -34, x: 6, duration: 5.8, delay: 1.6 },
        { left: '91%', top: '58%', size: 'w-2.5 h-2.5', y: -24, x: -8, duration: 6.7, delay: 0.9 },
        { left: '16%', top: '46%', size: 'w-2 h-2', y: -20, x: 7, duration: 5.5, delay: 2.1 },
        { left: '52%', top: '62%', size: 'w-3 h-3', y: -30, x: -5, duration: 6.1, delay: 1.4 },
        { left: '84%', top: '10%', size: 'w-2 h-2', y: -18, x: -6, duration: 4.9, delay: 1.9 },
        { left: '34%', top: '88%', size: 'w-3 h-3', y: -26, x: 9, duration: 7.4, delay: 0.3 },
      ].map((dot, i) => (
        <motion.div
          key={i}
          className={`absolute ${dot.size} rounded-full opacity-20`}
          style={{
            backgroundColor:
              i % 3 === 0
                ? primaryColor
                : i % 3 === 1
                  ? secondaryColor
                  : accentColor,
            left: dot.left,
            top: dot.top,
          }}
          animate={{
            y: [0, dot.y, 0],
            x: [0, dot.x, 0],
            opacity: [0.1, 0.3, 0.1],
          }}
          transition={{
            duration: dot.duration,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: dot.delay,
          }}
        />
      ))}
    </div>
  );
}
