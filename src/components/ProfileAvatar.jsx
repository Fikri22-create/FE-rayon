// src/components/ProfileAvatar.jsx
import React, { useEffect, useState } from 'react';
import useAuth from '../hooks/useAuth';
import api from '../services/api';
import { motion } from 'framer-motion';
import { Shimmer } from './LoadingSkeleton'; // Assume a shimmer placeholder component

const ProfileAvatar = () => {
  const { user } = useAuth();
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { // fetch avatar
    if (user?.avatarUrl) {
      setAvatarUrl(user.avatarUrl);
    }
    setLoading(false);
  }, [user?.avatarUrl]);

  if (loading) {
    return <Shimmer className="w-10 h-10 rounded-full" />;
  }

  const src = avatarUrl?.startsWith('http') ? avatarUrl : `http://localhost:5000${avatarUrl}`;
  const initials = user?.name ? user.name.split(' ').map(n => n[0]).join('') : '';

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="flex items-center justify-center w-10 h-10 rounded-full overflow-hidden bg-gray-200"
    >
      {src ? (
        <img src={src} alt="Avatar" className="w-full h-full object-cover" />
      ) : (
        <span className="text-sm font-bold text-gray-600">{initials}</span>
      )}
    </motion.div>
  );
};

export default ProfileAvatar;
