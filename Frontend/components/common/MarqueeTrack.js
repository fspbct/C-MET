import React from 'react';
import Box from '@mui/material/Box';

/**
 * MarqueeTrack
 * Shared infinite CSS marquee container (Tec-Verse-inspired) with staggered
 * fade-up reveal delays, hover/focus pause, and duplicate loop group for seamless wrapping.
 */
export default function MarqueeTrack({
  items = [],
  paused = false,
  secondsPerCard = 5,
  renderCard,
  cardWidth = 320,
}) {
  if (!items || items.length === 0) return null;
  const durationSec = Math.max(22, items.length * secondsPerCard);

  return (
    <Box className="cmet-marquee-viewport">
      <Box
        className={`cmet-marquee-track ${paused ? 'is-paused' : ''}`}
        style={{
          '--media-card-count': items.length,
          '--marquee-duration': `${durationSec}s`,
        }}
      >
        <Box className="cmet-marquee-group">
          {items.map((item, idx) => (
            <Box
              component="article"
              key={item.id || idx}
              data-reveal="fade-up"
              data-reveal-delay={idx * 80}
              className="media-overlay-card cmet-fade-in-up"
              style={{
                width: cardWidth,
                animationDelay: `${idx * 80}ms`,
                transitionDelay: `${idx * 40}ms`,
              }}
            >
              {renderCard(item, idx, { isClone: false })}
            </Box>
          ))}
        </Box>

        {items.length > 1 && (
          <Box className="cmet-marquee-group" aria-hidden="true">
            {items.map((item, idx) => (
              <Box
                component="article"
                key={`clone-${item.id || idx}`}
                className="media-overlay-card"
                style={{ width: cardWidth }}
              >
                {renderCard(item, idx, { isClone: true })}
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}
