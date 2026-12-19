/**
 * Lluvia de confeti sobre una capa fija (#confetti-layer).
 * Los estilos de animación están en css/base.css (.confetti-piece).
 */

const COLORS = ['#F06BA8', '#F4C95D', '#98C9A3', '#D94E5A', '#8AB4E8'];
const PIECES = 28;
const LIFETIME_MS = 2400;

export function launchConfetti(layerId = 'confetti-layer') {
  const layer = document.getElementById(layerId);
  if (!layer) return;

  for (let i = 0; i < PIECES; i++) {
    const dot = document.createElement('span');
    const size = `${7 + Math.random() * 6}px`;
    dot.className = 'confetti-piece absolute rounded-full';
    Object.assign(dot.style, {
      left: `${Math.random() * 100}%`,
      top: '-10px',
      width: size,
      height: size,
      backgroundColor: COLORS[i % COLORS.length],
      animationDelay: `${Math.random() * 0.45}s`,
    });
    layer.appendChild(dot);
    setTimeout(() => dot.remove(), LIFETIME_MS);
  }
}
