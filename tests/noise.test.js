// Ebene 5 liest ihr Rauschen aus einer 64³-Karte statt es zu rechnen: Die Karte muss dieselbe Landschaft ergeben wie
// vnoise3 – daraus rechnet meso.js die Lage der Hotspots, Poren und des Wassers. Weicht sie ab, schweben sie neben der Fläche.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mulberry32, noiseLattice, vnoise3 } from '../web/js/util.js';

const N = 64, grid = noiseLattice(N);
const wrap = (k) => ((k % N) + N) % N;
const at = (x, y, z) => grid[wrap(x) + N * (wrap(y) + N * wrap(z))];
const ease = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;

// wie vn() im Shader: Lage in der Zelle weich verzerrt, dann mischt die Grafikkarte linear
function sample(x, y, z) {
  const [i, j, k] = [x, y, z].map(Math.floor), [u, v, w] = [x - i, y - j, z - k].map(ease);
  const row = (b, c) => mix(at(i, b, c), at(i + 1, b, c), u);
  return mix(mix(row(j, k), row(j + 1, k), v), mix(row(j, k + 1), row(j + 1, k + 1), v), w);
}

test('Rauschkarte: gleiche Werte wie vnoise3, auch bei negativen Orten', () => {
  const rand = mulberry32(5);
  for (let n = 0; n < 4000; n++) {
    const p = [0, 1, 2].map(() => (rand() - 0.5) * (N - 2));
    assert.ok(Math.abs(sample(...p) - vnoise3(...p)) < 1e-5, `${p}: ${sample(...p)} statt ${vnoise3(...p)}`);
  }
});
