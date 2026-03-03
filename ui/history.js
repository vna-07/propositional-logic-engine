// ui/history.js — Session history panel
// Tracks recent evaluations. Clicking an item reloads its expression.

const MAX_HISTORY = 20;
let history = [];

export function addHistory(expr, label, color) {
  history.unshift({ expr, label, color });
  if (history.length > MAX_HISTORY) history.pop();
  renderHistory();
}

export function clearHistory() {
  history = [];
  renderHistory();
}

function renderHistory() {
  const list = document.getElementById('history-list');
  const count = document.getElementById('history-count');
  if (count) count.textContent = history.length;

  if (!history.length) {
    list.innerHTML =
      '<div class="empty-state" style="padding:1.5rem">' +
        '<div class="empty-text" style="font-size:.72rem">No evaluations yet</div>' +
      '</div>';
    return;
  }

  list.innerHTML = '';
  history.forEach(item => {
    const el = document.createElement('div');
    el.className = 'history-item';
    el.innerHTML =
      `<div class="history-dot" style="background:${item.color}"></div>` +
      `<div class="history-expr">${item.expr.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>` +
      `<div class="history-badge" style="background:rgba(255,255,255,.05);color:var(--text-muted)">${item.label}</div>`;
    el.addEventListener('click', () => {
      const active = document.querySelector('.panel.active .expr-input');
      if (active) { active.value = item.expr; active.focus(); }
    });
    list.appendChild(el);
  });
}