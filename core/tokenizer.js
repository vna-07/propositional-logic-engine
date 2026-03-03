// core/tokenizer.js — Lexer
// Converts a raw expression string into a typed token array.
// To add a new operator: add a pattern entry to TOKEN_PATTERNS.

const TOKEN_PATTERNS = [
  [/^\s+/,   null],
  [/^<->/,   'IFF'],
  [/^->/,    'IMPLIES'],
  [/^~/,     'NOT'],
  [/^&/,     'AND'],
  [/^\|/,    'OR'],
  [/^\(/,    'LPAREN'],
  [/^\)/,    'RPAREN'],
  [/^T\b/,   'CONST_TRUE'],
  [/^F\b/,   'CONST_FALSE'],
  [/^[a-z]/, 'VAR'],
];

export function tokenize(input) {
  const tokens = [];
  let rem = input.trim();
  while (rem.length > 0) {
    let matched = false;
    for (const [pat, kind] of TOKEN_PATTERNS) {
      const m = rem.match(pat);
      if (m) {
        if (kind) tokens.push({ kind, value: m[0] });
        rem = rem.slice(m[0].length);
        matched = true;
        break;
      }
    }
    if (!matched) throw new SyntaxError(`Unexpected character: '${rem[0]}'`);
  }
  return tokens;
}

export function extractVars(tokens) {
  return [...new Set(tokens.filter(t => t.kind === 'VAR').map(t => t.value))].sort();
}