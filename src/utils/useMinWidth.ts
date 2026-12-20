import React from 'react';

export function useMinWidth(minWidthPx: number): boolean {
  const getMatches = () =>
    typeof window !== 'undefined' ? window.innerWidth >= minWidthPx : true;

  const [matches, setMatches] = React.useState<boolean>(getMatches);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const update = () => setMatches(window.innerWidth >= minWidthPx);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [minWidthPx]);

  return matches;
}
