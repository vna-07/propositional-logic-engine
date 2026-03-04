LogicLab — Propositional Logic Engine
A browser-based propositional logic tool that evaluates logical formulas, generates truth tables, checks equivalence, validates arguments, and converts expressions to CNF — all offline, no server required.
🔗 Live Demo

Features

Truth Table Generator — builds a complete truth table for any propositional formula
Formula Classifier — automatically identifies tautologies, contradictions, and contingencies
Equivalence Checker — determines whether two formulas are logically equivalent, with counterexample on failure
Argument Validity Checker — checks whether a conclusion follows from a set of premises, with counterexample on failure
CNF Converter — converts any formula to Conjunctive Normal Form step by step
Session History — tracks all evaluations with classification and color coding
Dark / Light Mode — toggle between themes


Syntax
SymbolMeaningExample~NOT~p&ANDp & q|ORp | q->IMPLIESp -> q<->IFFp <-> qTTruep & TFFalsep | F
Variables must be lowercase single letters (e.g. p, q, r).

How to Use
Open index.html in any modern browser or visit the live demo — no installation or server needed.

Analyzer — type a formula and click Evaluate to get a truth table and classification
Equivalence — enter two formulas to check if they are logically equivalent
Validity — enter premises (one per line) and a conclusion to check argument validity
CNF — enter a formula to convert it to Conjunctive Normal Form


Project Structure
propositional-logic-engine/
├── index.html          # UI layout
├── app.js              # Application controller
├── core/
│   ├── tokenizer.js    # Lexer — converts input string to tokens
│   ├── parser.js       # Recursive descent parser — builds AST
│   ├── evaluator.js    # AST evaluator — computes boolean results
│   ├── analyzer.js     # High-level logic operations
│   ├── truthTable.js   # Truth table generator
│   └── cnf.js          # CNF converter
├── ui/
│   ├── render.js       # Output rendering
│   ├── history.js      # Session history
│   ├── stats.js        # Session statistics
│   └── symbols.js      # Symbol toolbar
└── css/
    └── style.css       # Theming and layout

What I Learned

Building a recursive descent parser from scratch and constructing an Abstract Syntax Tree (AST)
Evaluating logical expressions by recursively walking an AST
Generating truth tables using bitmasking over all variable assignments
Implementing CNF conversion using De Morgan's laws and distribution rules
Structuring a vanilla JS project with clean separation between logic and UI


License
MIT © 2026 Ayolela Vena
