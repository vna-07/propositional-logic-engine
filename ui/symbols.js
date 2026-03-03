// ui/symbols.js — Symbol toolbar insert-at-cursor logic
// Call init() once after DOMContentLoaded.

let activeInput = null;

export function init() {
  // Track whichever input has focus
  document.addEventListener('focusin', e => {
    if (e.target.classList.contains('expr-input')) {
      activeInput = e.target;
    }
  });

  // Symbol button clicks — use event delegation on toolbar
  document.addEventListener('click', e => {
    const btn = e.target.closest('.sym-btn');
    if (!btn) return;

    // Read the raw symbol from data attribute
    // HTML entities in data-sym are decoded automatically by the browser
    const sym = btn.dataset.sym;
    if (!sym) return;

    // Find target: last focused input, or first visible input in active panel
    const target = activeInput || document.querySelector('.panel.active .expr-input');
    if (!target) return;

    const start = typeof target.selectionStart === 'number' ? target.selectionStart : target.value.length;
    const end   = typeof target.selectionEnd   === 'number' ? target.selectionEnd   : target.value.length;

    target.value = target.value.slice(0, start) + sym + target.value.slice(end);
    const pos = start + sym.length;
    target.focus();
    // setSelectionRange must come after focus
    requestAnimationFrame(() => target.setSelectionRange(pos, pos));

    // Visual bounce feedback
    btn.style.transition = 'none';
    btn.style.transform = 'scale(0.82) translateY(1px)';
    setTimeout(() => {
      btn.style.transition = 'all 0.15s';
      btn.style.transform = '';
    }, 100);
  });
}