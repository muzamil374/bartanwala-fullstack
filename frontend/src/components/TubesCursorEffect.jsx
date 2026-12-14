import { useEffect, useRef } from 'react';

const BARTANWALA_PALETTES = [
  {
    tubes: ['#cbac6e', '#2dd4bf', '#e8cf97'],
    lights: ['#e8cf97', '#34d399', '#cbac6e', '#a7f3d0']
  },
  {
    tubes: ['#d4af37', '#10b981', '#f3dec0'],
    lights: ['#f3dec0', '#6ee7b7', '#c59b43', '#5eead4']
  }
];

export default function TubesCursorEffect() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let disposed = false;
    let tubesApp = null;
    let paletteIndex = 0;

    const handleClick = () => {
      if (!tubesApp?.tubes) return;
      paletteIndex = (paletteIndex + 1) % BARTANWALA_PALETTES.length;
      const next = BARTANWALA_PALETTES[paletteIndex];
      tubesApp.tubes.setColors(next.tubes);
      tubesApp.tubes.setLightsColors(next.lights);
    };

    async function initSnake() {
      try {
        const module = await import(
          /* @vite-ignore */
          'https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js'
        );
        if (disposed || !canvasRef.current) return;

        const TubesCursor = module.default;
        const initial = BARTANWALA_PALETTES[0];
        tubesApp = TubesCursor(canvas, {
          tubes: {
            colors: initial.tubes,
            lights: {
              intensity: 180,
              colors: initial.lights
            }
          }
        });

        window.addEventListener('click', handleClick, { passive: true });
      } catch (error) {
        console.error('Failed to load 3D tubes cursor effect:', error);
      }
    }

    initSnake();

    return () => {
      disposed = true;
      window.removeEventListener('click', handleClick);
      if (typeof tubesApp?.dispose === 'function') {
        tubesApp.dispose();
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
        opacity: 0.34
      }}
    />
  );
}