import React, { useState, useRef, useEffect } from 'react';
import Box from '@mui/material/Box';

/**
 * ProgressiveImage
 * Displays a blurred shimmer placeholder until the image finishes loading,
 * then smoothly sharpens and reveals the crisp photograph/banner.
 */
export default function ProgressiveImage({
  src,
  alt = '',
  height = 210,
  objectFit = 'cover',
  sx = {},
  imgProps = {},
}) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    setLoaded(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height,
        overflow: 'hidden',
        bgcolor: 'background.subtle',
        ...sx,
      }}
    >
      {/* Blurred Shimmer Placeholder shown until image finishes loading */}
      {!loaded && (
        <Box
          aria-hidden="true"
          className="cmet-blur-placeholder"
          sx={{
            position: 'absolute',
            inset: -8,
            zIndex: 1,
          }}
        />
      )}

      <Box
        ref={imgRef}
        component="img"
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        {...imgProps}
        sx={{
          width: '100%',
          height: '100%',
          objectFit,
          display: 'block',
          opacity: loaded ? 1 : 0,
          filter: loaded ? 'blur(0px)' : 'blur(10px)',
          transform: loaded ? 'scale(1)' : 'scale(1.04)',
          transition: 'opacity 0.4s ease, filter 0.45s ease, transform 0.45s ease',
        }}
      />
    </Box>
  );
}
