import React from 'react';
import { motion } from 'framer-motion';

const spinnerVariants = {
  rotate: {
    rotate: 360,
    transition: { repeat: Infinity, duration: 1, ease: 'linear' },
  },
};

const LoadingSpinner = ({ size = 40, color = '#3b82f6' }) => (
  <motion.div
    style={{ width: size, height: size, borderRadius: '50%', border: `4px solid ${color}`, borderTopColor: 'transparent' }}
    variants={spinnerVariants}
    animate="rotate"
    aria-label="Loading"
  />
);

export default LoadingSpinner;
