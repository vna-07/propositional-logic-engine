// core/analyzer.js — High-Level Logic Operations
// This is the main interface between the UI and the core engine.
//
// Exports:
//   analyzeExpression(expr)         => { variables, rows, classification }
//   checkEquivalence(expr1, expr2)  => { equivalent, counterexample, vars }
//   checkValidity(premises, conc)   => { valid, counterexample, vars }

import { tokenize, extractVars } from './tokenizer.js';
import { Parser } from './parser.js';
import { evaluate } from './evaluator.js';
import { generateTruthTable } from './truthTable.js';

function parse(expression) {
  const tokens = tokenize(expression);
  return { ast: new Parser(tokens).parse(), variables: extractVars(tokens) };
}

// 1. Analyze a single expression — truth table + classification
export function analyzeExpression(expression) {
  const { ast, variables } = parse(expression);
  const rows = generateTruthTable(ast, variables);
  const allTrue  = rows.every(r => r.result);
  const allFalse = rows.every(r => !r.result);
  const classification = allTrue ? 'tautology' : allFalse ? 'contradiction' : 'contingency';
  return { expression, variables, rows, classification };
}

// 2. Logical equivalence checker
export function checkEquivalence(expr1, expr2) {
  const p1 = parse(expr1), p2 = parse(expr2);
  const vars = [...new Set([...p1.variables, ...p2.variables])].sort();
  const n = vars.length;
  for (let i = 0; i < Math.pow(2, n); i++) {
    const env = {};
    for (let j = 0; j < n; j++) env[vars[j]] = Boolean((i >> (n - 1 - j)) & 1);
    if (evaluate(p1.ast, env) !== evaluate(p2.ast, env))
      return { equivalent: false, counterexample: env, vars };
  }
  return { equivalent: true, counterexample: null, vars };
}

// 3. Argument validity checker
export function checkValidity(premises, conclusion) {
  const parsed = premises.map(p => parse(p));
  const conc   = parse(conclusion);
  const vars   = [...new Set([...parsed.flatMap(p => p.variables), ...conc.variables])].sort();
  const n = vars.length;
  for (let i = 0; i < Math.pow(2, n); i++) {
    const env = {};
    for (let j = 0; j < n; j++) env[vars[j]] = Boolean((i >> (n - 1 - j)) & 1);
    if (!parsed.every(p => evaluate(p.ast, env))) continue; // skip rows where a premise is false
    if (!evaluate(conc.ast, env))
      return { valid: false, counterexample: env, vars };
  }
  return { valid: true, counterexample: null, vars };
}