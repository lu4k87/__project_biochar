// Kontaktschatten der Ästchen: viele überlagerte Flecken je Ast ergaben einen tiefschwarzen Saum rundum (2026-12-24)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tubeShade, SHADE_REACH } from '../web/js/util.js';

const mid = (d, lean = 0) => tubeShade(d, 0.15, 3, 3, lean);

test('Kontaktschatten: an der Flanke halb verdeckt, nach außen stetig bis 0', () => {
  assert.ok(mid(0) > 0.95, `Auflage ${mid(0)}`);
  assert.ok(mid(0.15) > 0.4 && mid(0.15) < 0.55, `Flanke ${mid(0.15)}`);
  assert.ok(mid(0.45) < 0.1, `3 Radien ${mid(0.45)}`);
  assert.equal(mid(SHADE_REACH * 0.15), 0);
  for (let d = 0; d < 0.6; d += 0.01) assert.ok(mid(d + 0.01) <= mid(d), `steigt bei ${d}`);
});

test('Kontaktschatten: Schattenseite kräftiger als Lichtseite, nie über 1', () => {
  for (let d = 0.01; d < 0.59; d += 0.01) {
    assert.ok(mid(d, 1) > mid(-d, 1), `Seite bei ${d}`);
    assert.ok(mid(d, 1) <= 1 && mid(-d, 1) >= 0);
  }
});

test('Kontaktschatten: läuft an den Enden weich aus', () => {
  const at = (s0) => tubeShade(0.1, 0.15, s0, 6 - s0);
  assert.ok(at(0) < 0.6 * at(3), `Ende ${at(0)} zu Mitte ${at(3)}`);
  assert.ok(at(-0.6) < 0.05, `4 Radien dahinter ${at(-0.6)}`);
});

test('Waldboden: Ästchen legen keine Flecken-Ketten, sondern je ein Band', () => {
  const src = readFileSync(new URL('../web/js/levels/ground.js', import.meta.url), 'utf8');
  assert.ok(!/of samp\)[^\n]*blobs\.push/.test(src), 'Flecken je Abtastpunkt überlagern sich zu Schwarz');
  assert.equal((src.match(/shadeBand\((tw|b),/g) ?? []).length, 2, 'Hauptast und Seitenzweig');
});
