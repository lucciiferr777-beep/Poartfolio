import React from 'react';

export function isVideoUrl(url = '') {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(url || '');
}

export default function MediaDisplay({
  src,
  poster,
  fallback = '/images/portrait-orange.jpg',
  alt = '',
  className = '',
  controls = false,
  autoPlay = true,
  loop = true,
  muted = true,
}) {
  if (!src && !poster) return null;
  if (isVideoUrl(src)) {
    return (
      <video
        src={src}
        poster={poster || undefined}
        className={className}
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        playsInline
        preload="metadata"
        controls={controls}
      />
    );
  }
  return (
    <img
      src={src || poster}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      onError={(e) => {
        if (fallback && !e.currentTarget.src.endsWith(fallback)) {
          e.currentTarget.src = fallback;
        }
      }}
    />
  );
}
