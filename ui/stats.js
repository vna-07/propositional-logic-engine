// ui/stats.js — Session stat counters (dashboard cards)

const stats = { evals: 0, taut: 0, cont: 0, lastVars: 0 };

export function recordAnalysis(classification, varCount) {
  stats.evals++;
  if (classification === 'tautology')     stats.taut++;
  if (classification === 'contradiction') stats.cont++;
  stats.lastVars = varCount;
  render();
}

export function recordEval() {
  stats.evals++;
  render();
}

function render() {
  set('stat-evals', stats.evals);
  set('stat-taut',  stats.taut);
  set('stat-cont',  stats.cont);
  set('stat-vars',  stats.lastVars || '—');
}

function set(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}