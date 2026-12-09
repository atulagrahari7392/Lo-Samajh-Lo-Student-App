import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

export type Icon3DName =
  | 'ncert'
  | 'live'
  | 'mock-tests'
  | 'typing'
  | 'notes'
  | 'alerts'
  | 'pyq'
  | 'current-affairs'
  | 'courses'
  | 'profile-avatar'
  | 'stats-chart'
  | 'trophy'
  | 'settings-gear'
  | 'help-chat'
  | 'bookmarks'
  | 'downloads'
  | 'checklist';

const ICON_3D_PATHS: Record<Icon3DName, string> = {
  ncert: '/icons/3d/ncert.svg',
  live: '/icons/3d/live.png',
  'mock-tests': '/icons/3d/mock-tests.png',
  typing: '/icons/3d/typing.svg',
  notes: '/icons/3d/notes.svg',
  alerts: '/icons/3d/alerts.svg',
  pyq: '/icons/3d/pyq.png',
  'current-affairs': '/icons/3d/current-affairs.svg',
  courses: '/icons/3d/courses.svg',
  'profile-avatar': '/icons/3d/profile-avatar.svg',
  'stats-chart': '/icons/3d/stats-chart.svg',
  trophy: '/icons/3d/trophy.svg',
  'settings-gear': '/icons/3d/settings-gear.svg',
  'help-chat': '/icons/3d/help-chat.svg',
  bookmarks: '/icons/3d/bookmarks.svg',
  downloads: '/icons/3d/downloads.svg',
  checklist: '/icons/3d/checklist.svg',
};

interface Icon3DProps {
  name: Icon3DName;
  alt?: string;
  className?: string;
  fallback?: React.ReactNode;
}

export const Icon3D: React.FC<Icon3DProps> = ({
  name,
  alt = '',
  className = 'w-10 h-10 object-contain shrink-0 select-none',
  fallback,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <>
        {fallback ?? <Sparkles className="w-5 h-5 text-[#6C63FF]" aria-hidden="true" />}
      </>
    );
  }

  return (
    <img
      src={ICON_3D_PATHS[name]}
      alt={alt}
      loading="eager"
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export default Icon3D;
