// ui/render.js — All DOM rendering functions
// Keeps all HTML-building logic out of app.js and out of core/.
// Import this wherever you need to display results.

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function mkEl(tag, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}

// Animated step-by-step list
export function makeSteps(steps) {
  const wrap = mkEl('div', 'steps-area');
  steps.forEach((s, i) => {
    const item = mkEl('div', `step-item step-${s.type}`);
    item.innerHTML =
      `<div class="step-num">${i + 1}</div>` +
      `<div class="step-content">` +
        `<div class="step-title">${s.title}</div>` +
        `<div class="step-detail">${s.detail}</div>` +
      `</div>`;
    wrap.appendChild(item);
    setTimeout(() => item.classList.add('revealed'), i * 280 + 50);
  });
  return wrap;
}

// Truth table DOM element with animated rows
export function buildTable(variables, expression, rows) {
  const table = document.createElement('table');
  table.className = 'truth-table';

  const thead = table.createTHead();
  const hr = thead.insertRow();
  variables.forEach(v => {
    const th = document.createElement('th');
    th.textContent = v;
    hr.appendChild(th);
  });
  const thr = document.createElement('th');
  thr.className = 'th-result';
  thr.textContent = expression;
  hr.appendChild(thr);

  const tbody = table.createTBody();
  rows.forEach((row, idx) => {
    const tr = tbody.insertRow();
    tr.className = 'row-anim';
    tr.style.animationDelay = `${idx * 22}ms`;
    variables.forEach(v => {
      const td = tr.insertCell();
      td.textContent = row.assignment[v] ? 'T' : 'F';
      td.className = row.assignment[v] ? 'val-t' : 'val-f';
    });
    const tdr = tr.insertCell();
    tdr.textContent = row.result ? 'T' : 'F';
    tdr.className = `td-result ${row.result ? 'val-t' : 'val-f'}`;
  });
  return table;
}

// Large result banner
export function makeBanner(cls, icon, labelText, valueText, metaHtml) {
  const banner = mkEl('div', `result-banner ${cls}`);
  banner.innerHTML =
    `<div class="banner-icon">${icon}</div>` +
    `<div class="banner-text">` +
      `<div class="banner-label">${labelText}</div>` +
      `<div class="banner-value">${esc(valueText)}</div>` +
    `</div>` +
    (metaHtml ? `<div class="banner-meta">${metaHtml}</div>` : '');
  return banner;
}

// Counterexample pill row
export function makeCounterRow(counterexample) {
  const row = mkEl('div', 'counter-row');
  row.innerHTML = '<span class="counter-label">Counterexample</span>' +
    Object.entries(counterexample)
      .map(([k, v]) => `<span class="counter-pill">${k} = ${v ? 'T' : 'F'}</span>`)
      .join('');
  return row;
}

// Error block
export function makeError(msg) {
  const el = mkEl('div', 'step-item step-error');
  el.style.cssText = 'opacity:1;transform:none';
  el.innerHTML =
    `<div class="step-num">!</div>` +
    `<div class="step-content">` +
      `<div class="step-title">Error</div>` +
      `<div class="step-detail">${esc(msg)}</div>` +
    `</div>`;
  return el;
}

export function clearOutput() {
  const out = document.getElementById('output');
  out.innerHTML =
    '<div class="empty-state">' +
      '<div class="empty-icon">&#8866;</div>' +
      '<div class="empty-text">Enter a formula above and click Evaluate<br/>Results appear here with step-by-step analysis</div>' +
    '</div>';
  document.getElementById('output-meta').textContent = '';
}

export function getOutput() {
  return document.getElementById('output');
}

export function setMeta(text) {
  document.getElementById('output-meta').textContent = text;
}