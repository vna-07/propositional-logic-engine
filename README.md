# LogicLab — Propositional Logic Engine
 
A browser-based propositional logic tool that evaluates logical formulas, generates truth tables, checks equivalence, validates arguments, and converts expressions to CNF — all offline, no server required.
 
[![Live Demo](https://img.shields.io/badge/demo-live-brightgreen)](https://vna-07.github.io/propositional-logic-engine)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Vanilla JS](https://img.shields.io/badge/built%20with-Vanilla%20JS-yellow)
 
---
 
## Features
 
| Feature | Description |
|---|---|
| **Truth Table Generator** | Builds a complete truth table for any propositional formula |
| **Formula Classifier** | Automatically identifies tautologies, contradictions, and contingencies |
| **Equivalence Checker** | Determines whether two formulas are logically equivalent, with counterexample on failure |
| **Argument Validity Checker** | Checks whether a conclusion follows from a set of premises, with counterexample on failure |
| **CNF Converter** | Converts any formula to Conjunctive Normal Form step by step |
| **Session History** | Tracks all evaluations with classification and color coding |
| **Dark / Light Mode** | Toggle between themes |
 
---
 
## Syntax
 
| Symbol | Meaning | Example |
|--------|---------|---------|
| `~` | NOT | `~p` |
| `&` | AND | `p & q` |
| `\|` | OR | `p \| q` |
| `->` | IMPLIES | `p -> q` |
| `<->` | IFF | `p <-> q` |
| `T` | True | `p & T` |
| `F` | False | `p \| F` |
 
> Variables must be lowercase single letters (e.g. `p`, `q`, `r`).
 
---
 
## How to Use
 
Open `index.html` in any modern browser — no installation or server needed.
 
- **Analyzer** — type a formula and click *Evaluate* to get a truth table and classification
- **Equivalence** — enter two formulas to check if they are logically equivalent
- **Validity** — enter premises (one per line) and a conclusion to check argument validity
- **CNF** — enter a formula to convert it to Conjunctive Normal Form
---
 
## Getting Started
 
```bash
git clone https://github.com/vna-07/propositional-logic-engine.git
cd propositional-logic-engine
open index.html   # or double-click it in your file explorer
```
 
No build step, no dependencies, no server. Just open and use.
 
---
 
## Project Structure
 
```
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
```
 
---
 
## How It Works
 
LogicLab is built entirely in vanilla JavaScript with no frameworks or external dependencies. The core pipeline follows the classic interpreter pattern:
 
1. **Tokenizer** (`core/tokenizer.js`) — scans the input string and emits a flat list of tokens (operators, variables, parentheses, constants)
2. **Parser** (`core/parser.js`) — consumes the token stream using recursive descent and builds an Abstract Syntax Tree (AST) that respects operator precedence
3. **Evaluator** (`core/evaluator.js`) — walks the AST recursively, substituting variable assignments and computing a boolean result
4. **Truth Table** (`core/truthTable.js`) — enumerates all $2^n$ variable assignments using bitmasking and calls the evaluator for each row
5. **Analyzer** (`core/analyzer.js`) — uses truth table results to classify formulas and check equivalence and argument validity
6. **CNF Converter** (`core/cnf.js`) — transforms the AST to Conjunctive Normal Form by applying De Morgan's laws, eliminating implications, and distributing OR over AND
---
 
## What I Learned
 
- Building a **recursive descent parser** from scratch and constructing an Abstract Syntax Tree (AST)
- Evaluating logical expressions by recursively walking an AST
- Generating truth tables using **bitmasking** over all variable assignments
- Implementing **CNF conversion** using De Morgan's laws and distribution rules
- Structuring a vanilla JS project with clean separation between logic and UI layers
---
 
## Contributing
 
Contributions are welcome! To get started:
 
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m 'Add your feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request
Please open an issue first for major changes so we can discuss the approach.
 
---
 
## License
 
This project is licensed under the [MIT License](LICENSE).
 
---
 
*Built by [@vna-07](https://github.com/vna-07)*
