// app.js - Application Controller
// Wires UI to core. Edit core/*.js for logic, ui/*.js for rendering, css/style.css for looks.

import { analyzeExpression, checkEquivalence, checkValidity } from './core/analyzer.js';
import { tokenize }           from './core/tokenizer.js';
import { Parser }             from './core/parser.js';
import { toCNF, astToString } from './core/cnf.js';
import { makeSteps, buildTable, makeBanner, makeCounterRow, makeError,
         clearOutput, getOutput, setMeta, esc } from './ui/render.js';
import { addHistory, clearHistory } from './ui/history.js';
import { recordAnalysis, recordEval } from './ui/stats.js';

// ES modules execute after DOM is ready — no DOMContentLoaded needed
bindTabs();
bindButtons();
bindEnterKey();
bindNavItems();

function bindTabs() {
  document.querySelectorAll('.mode-tab').forEach(tab => {
    tab.addEventListener('click', () => switchMode(tab.dataset.mode));
  });
}

function bindNavItems() {
  document.querySelectorAll('[data-mode-nav]').forEach(item => {
    item.addEventListener('click', () => {
      switchMode(item.dataset.modeNav);
      document.querySelectorAll('[data-mode-nav]').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  });
  document.getElementById('btn-clear-history')?.addEventListener('click', () => clearHistory());
}

function switchMode(mode) {
  document.querySelectorAll('.mode-tab').forEach(t => t.classList.toggle('active', t.dataset.mode === mode));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + mode));
  const titles = { analyze:'Expression Analyzer', equivalence:'Equivalence Checker', validity:'Argument Validity', cnf:'CNF Converter' };
  const el = document.getElementById('topbar-title');
  if (el) el.textContent = titles[mode] || mode;
  clearOutput();
}

function bindButtons() {
  document.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => runAction(btn.dataset.action));
  });
}

function bindEnterKey() {
  document.querySelectorAll('.expr-input:not(.expr-textarea)').forEach(inp => {
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') inp.closest('.panel')?.querySelector('[data-action]')?.click();
    });
  });
}

function runAction(action) {
  clearOutput();
  try {
    if (action === 'analyze') {
      const expr = val('i-analyze');
      if (!expr) return showErr('Please enter an expression.');
      const result = analyzeExpression(expr);
      renderAnalysis(result);
      recordAnalysis(result.classification, result.variables.length);
      const color = { tautology:'var(--green)', contradiction:'var(--red)', contingency:'var(--amber)' }[result.classification];
      addHistory(expr, result.classification, color);
    }
    else if (action === 'equivalence') {
      const e1 = val('i-eq1'), e2 = val('i-eq2');
      if (!e1 || !e2) return showErr('Both expressions are required.');
      const result = checkEquivalence(e1, e2);
      renderEquivalence(e1, e2, result);
      recordEval();
      addHistory(e1 + ' equiv ' + e2, result.equivalent ? 'equiv' : 'not equiv', result.equivalent ? 'var(--green)' : 'var(--red)');
    }
    else if (action === 'validity') {
      const premises = val('i-premises').split('\n').map(s => s.trim()).filter(Boolean);
      const conclusion = val('i-conclusion');
      if (!premises.length || !conclusion) return showErr('Enter at least one premise and a conclusion.');
      const result = checkValidity(premises, conclusion);
      renderValidity(premises, conclusion, result);
      recordEval();
      addHistory(premises.join(', ') + ' => ' + conclusion, result.valid ? 'valid' : 'invalid', result.valid ? 'var(--green)' : 'var(--red)');
    }
    else if (action === 'cnf') {
      const expr = val('i-cnf');
      if (!expr) return showErr('Please enter an expression.');
      const ast = new Parser(tokenize(expr)).parse();
      const cnf = astToString(toCNF(ast));
      renderCNF(expr, cnf);
      recordEval();
      addHistory(expr, 'cnf', 'var(--accent2)');
    }
  } catch (e) { showErr(e.message); }
}

function renderAnalysis({ expression, variables, rows, classification }) {
  const out = getOutput();
  setMeta(variables.length + ' vars ' + rows.length + ' rows');
  const steps = [
    { type:'info',    title:'Tokenize & Parse',     detail:'Parsed into AST. Variables: ' + (variables.join(', ') || 'none') },
    { type:'info',    title:'Generate Truth Table', detail:variables.length + ' variable(s) = ' + rows.length + ' rows' },
    { type: classification === 'tautology' ? 'success' : classification === 'contradiction' ? 'error' : 'info',
      title:'Classify Formula',
      detail: classification === 'tautology' ? 'All rows TRUE -> Tautology'
            : classification === 'contradiction' ? 'All rows FALSE -> Contradiction'
            : rows.filter(r=>r.result).length + ' true, ' + rows.filter(r=>!r.result).length + ' false -> Contingency' },
  ];
  out.innerHTML = '';
  out.appendChild(makeSteps(steps));
  setTimeout(() => {
    const icons = { tautology:'checkmark', contradiction:'X', contingency:'half' };
    const labels = { tautology:'Tautology', contradiction:'Contradiction', contingency:'Contingency' };
    out.appendChild(makeBanner(classification,
      { tautology:'✓', contradiction:'✗', contingency:'◑' }[classification],
      'Classification', labels[classification],
      '<div style="font-family:var(--font-mono);font-size:.8rem;color:var(--text-dim)">' + esc(expression) + '</div>'));
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    wrap.appendChild(buildTable(variables, expression, rows));
    out.appendChild(wrap);
  }, steps.length * 280 + 120);
}

function renderEquivalence(e1, e2, { equivalent, counterexample, vars }) {
  const out = getOutput();
  setMeta(vars.length + ' vars');
  const n = Math.pow(2, vars.length);
  const steps = [
    { type:'info',  title:'Parse Both Formulas',  detail:'Variables: ' + vars.join(', ') },
    { type:'info',  title:'Compare Truth Tables', detail:'Checked all ' + n + ' assignments' },
    { type: equivalent ? 'success' : 'error',
      title: equivalent ? 'Formulas are Equivalent' : 'Counterexample Found',
      detail: equivalent ? 'Both produce identical truth values under every assignment'
        : 'Differ at: ' + Object.entries(counterexample).map(([k,v])=>k+'='+(v?'T':'F')).join(', ') },
  ];
  out.innerHTML = '';
  out.appendChild(makeSteps(steps));
  setTimeout(() => {
    out.appendChild(makeBanner(equivalent ? 'equivalent' : 'not-equiv', equivalent ? 'equiv' : 'not-equiv', 'Result', equivalent ? 'Logically Equivalent' : 'Not Equivalent'));
    if (!equivalent && counterexample) out.appendChild(makeCounterRow(counterexample));
  }, steps.length * 280 + 120);
}

function renderValidity(premises, conclusion, { valid, counterexample, vars }) {
  const out = getOutput();
  setMeta(premises.length + ' premise(s), ' + vars.length + ' vars');
  const steps = [
    { type:'info',  title:'Parse Premises & Conclusion', detail:premises.length + ' premise(s). Variables: ' + vars.join(', ') },
    { type:'info',  title:'Search for Counterexample',   detail:'Checking ' + Math.pow(2,vars.length) + ' assignments where all premises hold' },
    { type: valid ? 'success' : 'error',
      title: valid ? 'Argument is Valid' : 'Argument is Invalid',
      detail: valid ? 'No assignment makes all premises true and conclusion false'
        : 'Premises hold but conclusion fails: ' + Object.entries(counterexample).map(([k,v])=>k+'='+(v?'T':'F')).join(', ') },
  ];
  out.innerHTML = '';
  out.appendChild(makeSteps(steps));
  setTimeout(() => {
    out.appendChild(makeBanner(valid ? 'valid' : 'invalid', valid ? 'valid' : 'invalid', 'Argument Validity', valid ? 'Valid Argument' : 'Invalid Argument'));
    if (!valid && counterexample) out.appendChild(makeCounterRow(counterexample));
  }, steps.length * 280 + 120);
}

function renderCNF(expression, cnf) {
  const out = getOutput();
  setMeta('conjunctive normal form');
  const steps = [
    { type:'info',    title:'Step 1 - Eliminate IFF and IMPLIES', detail:'Replace with AND / OR / NOT' },
    { type:'info',    title:'Step 2 - Push Negations Inward',     detail:"De Morgan's laws until ~ is on variables only" },
    { type:'success', title:'Step 3 - Distribute OR over AND',    detail:'Expand until all disjunctions are inside conjunctions' },
  ];
  out.innerHTML = '';
  out.appendChild(makeSteps(steps));
  setTimeout(() => {
    const result = document.createElement('div');
    result.className = 'result-banner valid';
    result.innerHTML = '<div class="banner-icon" style="font-size:.85rem;font-family:var(--font-mono);font-weight:700">CNF</div>'
      + '<div class="banner-text"><div class="banner-label">Conjunctive Normal Form</div>'
      + '<div style="font-family:var(--font-mono);font-size:.85rem;color:var(--text);margin-top:.3rem;word-break:break-all">' + esc(cnf) + '</div></div>';
    out.appendChild(result);
  }, steps.length * 280 + 120);
}

function val(id) { return document.getElementById(id)?.value?.trim() ?? ''; }
function showErr(msg) { const out = getOutput(); out.innerHTML = ''; out.appendChild(makeError(msg)); }