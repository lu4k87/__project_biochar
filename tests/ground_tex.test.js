// Waldboden-Texturen: Weichzeichnen nur einmal je Fläche, nie je gezeichneter Form. Ein Canvas-Filter rechnet jedes Mal die
// ganze Fläche; 2200 Laubstückchen einzeln = 26 s Rechenzeit. Unter macOS bricht der Grafikprozess darüber ab,
// der 3D-Kontext ist weg und Chrome sperrt WebGL für die ganze Domain (2026-12-23).
import test from 'node:test';
import assert from 'node:assert/strict';

const DRAW = new Set(['fill', 'stroke', 'fillRect', 'drawImage']);
let filtered = 0, drawn = 0;
const image = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) });
class FakeCanvas {
  constructor(width, height) { Object.assign(this, { width, height }); }
  getContext() {
    const state = {
      canvas: this,
      filter: 'none',
      createImageData: image,
      getImageData: (x, y, w, h) => image(w, h),
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
    };
    const saved = [];
    state.save = () => saved.push(state.filter);
    state.restore = () => { state.filter = saved.pop() ?? state.filter; };
    this.ctx ??= new Proxy(state, {
      get: (o, k) => o[k] ?? (() => { if (DRAW.has(k)) { drawn += 1; if (o.filter !== 'none') filtered += 1; } }),
    });
    return this.ctx;
  }
}

test('Waldboden: Weichzeichner läuft je Fläche, nicht je Form', async () => {
  globalThis.OffscreenCanvas = FakeCanvas;
  globalThis.createImageBitmap = async (c) => ({ width: c.width, height: c.height });
  const { paintAll } = await import('../web/js/levels/ground_tex.js');
  await paintAll(123, 256);
  assert.ok(drawn > 5000, `nur ${drawn} Zeichenaufrufe`);
  assert.ok(filtered > 0 && filtered < 50, `${filtered} von ${drawn} Zeichenaufrufen mit Weichzeichner`);
});
