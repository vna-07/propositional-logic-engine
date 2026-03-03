// core/evaluator.js — AST Evaluator
// Recursively walks the AST and returns a boolean result.
// env = { p: true, q: false, ... }

export function evaluate(node, env) {
  switch (node.kind) {
    case 'const':   return node.value;
    case 'var':     return env[node.name];
    case 'not':     return !evaluate(node.operand, env);
    case 'and':     return evaluate(node.left, env) && evaluate(node.right, env);
    case 'or':      return evaluate(node.left, env) || evaluate(node.right, env);
    case 'implies': return !evaluate(node.left, env) || evaluate(node.right, env); // p->q === ~p|q
    case 'iff':     return evaluate(node.left, env) === evaluate(node.right, env);
    default: throw new Error(`Unknown AST node kind: ${node.kind}`);
  }
}