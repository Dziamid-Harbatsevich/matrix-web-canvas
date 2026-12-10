export const CONFIG = {
  fadeSpeed: 0.65,
  minColSpeed: 0.55,
  speedRange: 0.9,
  chars: 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
};

export const SPEED_PRESETS = [
  { label: '1x', value: 16 },
  { label: '1.5x', value: 24 },
  { label: '2x', value: 32 },
  { label: '0.5x', value: 8 }
];

export const DENSITY_PRESETS = [
  { label: 'Normal (14px)', size: 14 },
  { label: 'Dense (12px)',  size: 12 },
  { label: 'Ultra (10px)',  size: 10 },
  { label: 'Large (18px)',  size: 18 },
  { label: 'XLarge (22px)',  size: 22 },
];

export const THEMES = [
  { name: 'Matrix',  trail: Array.of(0, 255, 65),   head: Array.of(187, 247, 208), hover: Array.of(209, 250, 229) },
  { name: 'Cyber',   trail: Array.of(56, 189, 248), head: Array.of(224, 242, 254), hover: Array.of(255, 255, 255) },
  { name: 'Amber',   trail: Array.of(245, 158, 11), head: Array.of(254, 243, 199), hover: Array.of(255, 255, 255) },
  { name: 'Crimson', trail: Array.of(244, 63, 94),  head: Array.of(255, 228, 230), hover: Array.of(255, 255, 255) }
];
