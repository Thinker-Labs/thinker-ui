/**
 * Lens: a displacement map for backdrop-filter, drawn per element size.
 * The rim of a rounded box bends what is behind it. Chrome applies SVG filters
 * to backdrop-filter; other browsers keep the frosted fallback in the CSS.
 */
const SVG_NS = 'http://www.w3.org/2000/svg';

export type LensOptions = { bend: number; bevel: number; dispersion: number; scale: number };

/** Signed distance to a rounded rectangle (negative inside) and the outward normal. */
function rim(x: number, y: number, w: number, h: number, r: number) {
  const px = x - w / 2;
  const py = y - h / 2;
  const qx = Math.abs(px) - (w / 2 - r);
  const qy = Math.abs(py) - (h / 2 - r);
  const ox = Math.max(qx, 0);
  const oy = Math.max(qy, 0);
  const d = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
  const sx = px < 0 ? -1 : 1;
  const sy = py < 0 ? -1 : 1;
  let nx: number;
  let ny: number;
  if (qx > 0 && qy > 0) {
    const len = Math.hypot(qx, qy) || 1;
    nx = (qx / len) * sx;
    ny = (qy / len) * sy;
  } else if (qx > qy) {
    nx = sx;
    ny = 0;
  } else {
    nx = 0;
    ny = sy;
  }
  return { d, nx, ny };
}

/** Draw the map. 128 is neutral. Near the rim the colour encodes the pull toward the centre. */
export function drawMap(w: number, h: number, radius: number, o: LensOptions): string {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(w, h);
  const r = Math.min(radius, w / 2, h / 2);
  const bevel = Math.max(2, Math.min(o.bevel, Math.min(w, h) / 2));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const { d, nx, ny } = rim(x + 0.5, y + 0.5, w, h, r);
      let vx = 0;
      let vy = 0;
      if (d < 0 && d > -bevel) {
        const t = -d / bevel; // 0 at the rim, 1 at the inner edge of the bevel
        const m = Math.pow(1 - t, 2.4) * o.bend;
        vx = -nx * m;
        vy = -ny * m;
      }
      const i = (y * w + x) * 4;
      img.data[i] = Math.max(0, Math.min(255, 128 + vx * 127));
      img.data[i + 1] = Math.max(0, Math.min(255, 128 + vy * 127));
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

const el = (tag: string, attrs: Record<string, string | number>) => {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
};

const channel = (name: string, matrix: string) =>
  el('feColorMatrix', { in: name, type: 'matrix', values: matrix, result: `${name}-c` });

/** Build a filter element for one box. Three displaced copies give the colour split at the rim. */
export function buildFilter(id: string, w: number, h: number, radius: number, o: LensOptions) {
  const filter = el('filter', {
    id,
    x: 0,
    y: 0,
    width: w,
    height: h,
    filterUnits: 'userSpaceOnUse',
    primitiveUnits: 'userSpaceOnUse',
    'color-interpolation-filters': 'sRGB',
  });
  const map = el('feImage', { href: drawMap(w, h, radius, o), x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'map' });
  filter.append(map);
  const split = [1 + o.dispersion * 0.12, 1, 1 - o.dispersion * 0.12];
  const names = ['dr', 'dg', 'db'];
  split.forEach((k, i) =>
    filter.append(el('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: o.scale * k, xChannelSelector: 'R', yChannelSelector: 'G', result: names[i] })),
  );
  filter.append(
    channel('dr', '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'),
    channel('dg', '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0'),
    channel('db', '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0'),
    el('feBlend', { in: 'dr-c', in2: 'dg-c', mode: 'screen', result: 'rg' }),
    el('feBlend', { in: 'rg', in2: 'db-c', mode: 'screen' }),
  );
  return filter;
}

/** Chromium applies url() filters to backdrop-filter. Safari and Firefox ignore them. */
export function supportsLens() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /Chrome\/|Chromium\/|Edg\//.test(ua) && !/OPR\/|Firefox\//.test(ua);
}
