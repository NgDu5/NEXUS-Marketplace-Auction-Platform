const LEGACY_DEMO_PHOTOS: Record<string, string> = {
  'demo/mouse.png': '/assets/stitch/remote/94ac6f68122aa629.webp',
  'demo/keyboard.png': '/assets/stitch/remote/a2399fe15ea1251e.webp',
  'demo/auction.png': '/assets/stitch/remote/b131f4839e5fa1ae.webp',
  'demo/last.png': '/assets/stitch/remote/8c0181e8567124f0.webp',
  'demo/receipt.png': '/assets/stitch/remote/3db034ef0df98999.webp',
};

export const imageSrc = (ref: unknown) => {
  const v = String(ref ?? '');
  if (LEGACY_DEMO_PHOTOS[v]) return LEGACY_DEMO_PHOTOS[v];
  return v.startsWith('/assets/') || v.startsWith('/api/v1/media/') || v.startsWith('https://') ? v : '/assets/stitch/artifact.svg';
};
