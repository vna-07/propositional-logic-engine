// core/parser.js — Recursive Descent Parser
// Builds an AST from a token array produced by tokenizer.js
//
// Operator precedence (lowest to highest):
//   <->  then  ->  then  |  then  &  then  ~  then  atoms

export class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.pos = 0;
  }

  parse() {
    const node = this.parseIff();
    if (this.pos < this.tokens.length)
      throw new SyntaxError(`Unexpected token '${this.tokens[this.pos].value}'`);
    return node;
  }

  parseIff() {
    let left = this.parseImplies();
    while (this.peek('IFF')) {
      this.consume('IFF');
      left = { kind: 'iff', left, right: this.parseImplies() };
    }
    return left;
  }

  parseImplies() {
    let left = this.parseOr();
    while (this.peek('IMPLIES')) {
      this.consume('IMPLIES');
      left = { kind: 'implies', left, right: this.parseOr() };
    }
    return left;
  }

  parseOr() {
    let left = this.parseAnd();
    while (this.peek('OR')) {
      this.consume('OR');
      left = { kind: 'or', left, right: this.parseAnd() };
    }
    return left;
  }

  parseAnd() {
    let left = this.parseNot();
    while (this.peek('AND')) {
      this.consume('AND');
      left = { kind: 'and', left, right: this.parseNot() };
    }
    return left;
  }

  parseNot() {
    if (this.peek('NOT')) {
      this.consume('NOT');
      return { kind: 'not', operand: this.parseNot() };
    }
    return this.parseAtom();
  }

  parseAtom() {
    if (this.peek('LPAREN')) {
      this.consume('LPAREN');
      const node = this.parseIff();
      this.consume('RPAREN');
      return node;
    }
    if (this.peek('CONST_TRUE'))  { this.consume('CONST_TRUE');  return { kind: 'const', value: true }; }
    if (this.peek('CONST_FALSE')) { this.consume('CONST_FALSE'); return { kind: 'const', value: false }; }
    if (this.peek('VAR')) {
      const name = this.tokens[this.pos].value;
      this.consume('VAR');
      return { kind: 'var', name };
    }
    const got = this.tokens[this.pos]?.value ?? 'end of input';
    throw new SyntaxError(`Expected atom, got '${got}'`);
  }

  peek(kind) {
    return this.pos < this.tokens.length && this.tokens[this.pos].kind === kind;
  }

  consume(kind) {
    if (!this.peek(kind))
      throw new SyntaxError(`Expected ${kind}, got '${this.tokens[this.pos]?.value ?? 'end'}'`);
    this.pos++;
  }
}