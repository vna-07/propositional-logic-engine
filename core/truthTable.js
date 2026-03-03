// core/truthTable.js — Truth Table Generator
// Generates all 2^n truth assignments. Time complexity: O(2^n).

import { evaluate } from './evaluator.js';

export function generateTruthTable(ast, variables) {
  const n = variables.length;
  const rows = [];
  for (let i = 0; i < Math.pow(2, n); i++) {
    const assignment = {};
    // Bit trick: variable j gets bit at position (n-1-j)
    // First variable alternates slowest: TTTT...FFFF...
    for (let j = 0; j < n; j++) {
      assignment[variables[j]] = Boolean((i >> (n - 1 - j)) & 1);
    }
    rows.push({ assignment, result: evaluate(ast, assignment) });
  }
  return rows;
}