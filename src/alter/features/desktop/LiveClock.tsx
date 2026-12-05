import React, { useEffect, useState } from 'react';

interface LiveClockProps {
  isDark: boolean;
}

export const LiveClock: React.FC<LiveClockProps> = React.memo(({ isDark }) => {
  const [currentTime, setCurrentTime] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const timer = setInterval(() => {
      const next = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setCurrentTime((prev) => (prev === next ? prev : next));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <span
      title="Heure locale"
      style={{
        fontSize: 12,
        fontWeight: 600,
        color: isDark ? 'rgba(255, 255, 255, 0.9)' : '#334155',
        cursor: 'default',
        fontVariantNumeric: 'tabular-nums',
        letterSpacing: '-0.02em',
        userSelect: 'none',
        padding: '0 4px',
      }}
    >
      {currentTime}
    </span>
  );
});
