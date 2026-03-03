// core/cnf.js — CNF Conversion
// Three-step pipeline:
//   1. Eliminate -> and <->
//   2. Push negations inward (De Morgan's laws)
//   3. Distribute OR over AND

// Step 1: eliminate -> and <->
function elim(n) {
  if (n.kind === 'const' || n.kind === 'var') return n;
  if (n.kind === 'not') return { kind: 'not', operand: elim(n.operand) };
  if (n.kind === 'and' || n.kind === 'or')
    return { kind: n.kind, left: elim(n.left), right: elim(n.right) };
  if (n.kind === 'implies')
    return { kind: 'or', left: { kind: 'not', operand: elim(n.left) }, right: elim(n.right) };
  if (n.kind === 'iff') {
    const p = elim(n.left), q = elim(n.right);
    return { kind: 'and',
      left:  { kind: 'or', left: { kind: 'not', operand: p }, right: q },
      right: { kind: 'or', left: { kind: 'not', operand: q }, right: p }
    };
  }
}

// Step 2: push negations inward to literals (NNF)
function nnf(n) {
  if (n.kind !== 'not') {
    if (n.kind === 'and' || n.kind === 'or')
      return { kind: n.kind, left: nnf(n.left), right: nnf(n.right) };
    return n;
  }
  const inner = n.operand;
  if (inner.kind === 'const') return { kind: 'const', value: !inner.value };
  if (inner.kind === 'var')   return n;                          // ~p stays ~p (literal)
  if (inner.kind === 'not')   return nnf(inner.operand);         // ~~p => p
  if (inner.kind === 'and')
    return { kind: 'or',  left: nnf({ kind: 'not', operand: inner.left }), right: nnf({ kind: 'not', operand: inner.right }) };
  if (inner.kind === 'or')
    return { kind: 'and', left: nnf({ kind: 'not', operand: inner.left }), right: nnf({ kind: 'not', operand: inner.right }) };
}

// Step 3: distribute OR over AND
function dist(n) {
  if (n.kind !== 'and' && n.kind !== 'or') return n;
  const l = dist(n.left), r = dist(n.right);
  if (n.kind === 'and') return { kind: 'and', left: l, right: r };
  // (A & B) | C  =>  (A | C) & (B | C)
  if (l.kind === 'and')
    return { kind: 'and', left: dist({ kind: 'or', left: l.left,  right: r }), right: dist({ kind: 'or', left: l.right, right: r }) };
  // A | (B & C)  =>  (A | B) & (A | C)
  if (r.kind === 'and')
    return { kind: 'and', left: dist({ kind: 'or', left: l, right: r.left  }), right: dist({ kind: 'or', left: l, right: r.right  }) };
  return { kind: 'or', left: l, right: r };
}

export function toCNF(ast) {
  return dist(nnf(elim(ast)));
}

export function astToString(n) {
  if (n.kind === 'const')   return n.value ? 'T' : 'F';
  if (n.kind === 'var')     return n.name;
  if (n.kind === 'not')     return '~' + astToString(n.operand);
  if (n.kind === 'and')     return `(${astToString(n.left)} & ${astToString(n.right)})`;
  if (n.kind === 'or')      return `(${astToString(n.left)} | ${astToString(n.right)})`;
  if (n.kind === 'implies') return `(${astToString(n.left)} -> ${astToString(n.right)})`;
  if (n.kind === 'iff')     return `(${astToString(n.left)} <-> ${astToString(n.right)})`;
}