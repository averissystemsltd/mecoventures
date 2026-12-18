'use client';

import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface JourneyFramesProps {
  selected: number;
  children: (index: number) => ReactNode;
}

// Mount only the requested media and the last loaded frame. A slow request
// must not fade the current picture to a blank background.
export function JourneyFrames({ selected, children }: JourneyFramesProps) {
  const [visible, setVisible] = useState(selected);
  const reduced = useReducedMotion();
  const frames = selected === visible ? [visible] : [visible, selected];

  return (
    <AnimatePresence initial={false}>
      {frames.map((index) => {
        const reveal = () => {
          if (index === selected) setVisible(index);
        };
        return (
          <motion.div
            className='me-frame'
            key={index}
            aria-hidden={index !== visible}
            onLoadCapture={reveal}
            onLoadedDataCapture={reveal}
            initial={{ opacity: 0, scale: reduced ? 1 : 1.04 }}
            animate={{ opacity: index === visible ? 1 : 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.45 }}
          >
            {children(index)}
          </motion.div>
        );
      })}
    </AnimatePresence>
  );
}
