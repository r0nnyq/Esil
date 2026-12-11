import { useState } from 'react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
  priority?: boolean;
}

export function ResilientImage({
  src,
  alt,
  fallbackTitle,
  className = 'w-full h-full object-cover',
  priority = false,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-[#181A1F] via-[#131519] to-[#0E0F12] flex flex-col items-center justify-center p-6 text-center select-none"
      >
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="text-[#C8A97E]/70 mb-3"
        >
          <circle cx="16" cy="16" r="11" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="16" cy="16" r="7" stroke="currentColor" strokeWidth="0.75" opacity="0.55" />
          <line x1="6" y1="26" x2="26" y2="6" stroke="currentColor" strokeWidth="0.85" opacity="0.4" />
        </svg>
        <span className="font-serif text-lg text-[#F4F1EC] leading-snug max-w-[22ch]">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
