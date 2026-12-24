---
name: gpu-time-under-load
description: GPU-Zeit je Bild vergleichen, wenn andere Programme die Grafikkarte mitbenutzen – schnellstes Zehntel statt Median
metadata:
  type: project
---

GPU-Zeit je Ebene (`EXT_disjoint_timer_query_webgl2`) für alt/neu in 3 abwechselnden Runden messen und das schnellste Zehntel vergleichen, nicht den Median.

**Why:** Andere Programme belegen die Grafikkarte des Heim-PCs mit 34–62 %; der Median schwankte dadurch von Lauf zu Lauf, das schnellste Zehntel nur um wenige Prozent (24.12.2026).
**How to apply:** alten Stand per `git archive` daneben ausliefern, beide mit `?dev&q=3&seed=7#ebene=n` messen, keine Aufnahmen parallel. Richtwerte Stufe Fein 1920 × 1080, RTX A5000, neu: Ebene 1–7 = 1,8 · 7,3 · 6,1 · 1,7 · 13,1 · 1,7 · 0,8 ms. Siehe [[headless-cdp-check]].
