import React from 'react';
import { motion } from 'framer-motion';
import mainPhoto from '../../Madam Speaker main photo.png';

/**
 * CircleOverlay component renders the gold‑bordered circular frame.
 * It mirrors the original styled div from StoryOverlay but contains no image.
 *
 * Props:
 *   left (string) – CSS left position (default '110%')
 *   top  (string) – CSS top position (default '-75%')
 */
export const CircleOverlay = ({ left = '110%', top = '-60%' }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.7 }}
    animate={{
      opacity: 1,
      scale: 1,
      transition: { delay: 0.4, type: 'spring', stiffness: 90, damping: 14 },
    }}
    style={{
      position: 'absolute',
      left,
      top,
      overflow: 'visible',
      zIndex: 2,
    }}
  >
    <div
      style={{
        width: 'clamp(100px, 18vw, 200px)',
        height: 'clamp(100px, 18vw, 200px)',
        position: 'relative',
      }}
    >
      {/* Circle border */}
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          border: '3px solid #ffd966',
          boxShadow:
            '0 0 25px rgba(255, 217, 102, 0.4), 0 0 50px rgba(255, 217, 102, 0.15), 0 8px 32px rgba(0,0,0,0.5)',
          animation: 'goldGlow 3s ease-in-out infinite',
          position: 'absolute',
          top: 0,
          left: 0,
          zIndex: 0,
        }}
      />
      {/* Image extending upward, positioned behind border */}
      <img
        src={mainPhoto}
        alt="Darshini Kanaparthi"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: '200%',
          objectFit: 'cover',
          objectPosition: 'bottom',
          display: 'block',
          zIndex: 1,
        }}
      />
    </div>
  </motion.div>
);

/**
 * PhotoOverlay component now renders only the image without the circular frame.
 */
export const PhotoOverlay = ({ left = '115%', top = '250%' }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.7 }}
    animate={{
      opacity: 1,
      scale: 1,
      transition: { delay: 0.4, type: 'spring', stiffness: 90, damping: 14 },
    }}
    style={{
      position: 'absolute',
      left,
      top,
      transform: 'translate(-50%, -130%)',
      zIndex: 2,
    }}
  >
    <img
      src={mainPhoto}
      alt="Darshini Kanaparthi"
      style={{
        width: 'clamp(100px, 18vw, 200px)',
        height: 'clamp(100px, 18vw, 200px)',
        objectFit: 'cover',
        objectPosition: 'center',
        display: 'block',
      }}
    />
  </motion.div>
);

// Default export kept for backward compatibility
export default PhotoOverlay;
