// Shared by every portrait in the main gallery.
export const ink = '#684336';
export const paper = '#fff6e6';
export const mint = '#bce8d1';
const warm = ['#ffc79d', '#ffaaa0', '#f8b5cc', '#ffda93'];
const accents = [...warm, '#ffe995', '#dfc6f7', mint, '#bde2fa'];

// Choose color independently so changing the palette preserves each face.
export function accentFor(seed, complexion = false) {
  const colors = complexion ? warm : accents;
  return colors[seed % colors.length];
}
