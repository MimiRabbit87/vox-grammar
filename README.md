# tree-sitter-vox

Tree-sitter grammar for the [Vox language](https://github.com/WatermelonJuiceCode/VoxlanguageCompiler)
(compiler 2.4.1), used by the [Zed extension](https://github.com/MimiRabbit87/vox-zed) and by the
[vox-analyzer](https://github.com/MimiRabbit87/vox-analyzer) grammar check.

> [!IMPORTANT]
> **AI-assisted project.** The grammar and its queries were written with AI coding agents
> (DeepSeek Harness + a deepseek model), validated against the Vox 2.4.1 standard library.
> Expect AI-typical rough edges — issues and pull requests are welcome.

## What it covers

Classes, structs, interfaces, enums, namespaces (`private namespace`), generics
(`template <typename T>`, `new Box<int>()`, `new Box<>()`), attributes, `signal`,
`Append`/`CanAppend`, `weak`, `abstract`, `const` methods, `foreach`, `switch` with `when`
guards and type guards, tuples, nullables, `ref`/`rest` parameters, string interpolation
(`$"..."`) and raw strings (`@"..."`).

Vox 2.2–2.4 additions: `from <module> using a, b;` imports, `read`/`write` accessors
(`: read, write` and custom bodies), `friend` permissions, list comprehensions including typed
assignment bindings, expression-bodied functions (`int f(int x) return x + 1;`), `async`/`await`,
`delete`, lambdas (`(int x) => ...`, `int(int x) => ref { ... }`) and function types as generic
arguments (`List<void(Window)>`).

Everything in `Lib/Code` of the 2.4.1 compiler (36 files) parses with zero ERROR/MISSING nodes.

## Layout

```
grammar.js        grammar definition
src/              generated parser (tree-sitter generate)
queries/          highlighting, brackets, indents and outline for editors
samples/          constructs.v — the coverage sample
```

## Build and test

```sh
npm install
npx tree-sitter generate
npx tree-sitter parse samples/constructs.v
```

The analyzer repository ships a stricter check that loads the compiled `vox.wasm`, parses 34 files
(samples + the standard library) and compiles every query in `queries/`:

```sh
npm run check:grammar        # inside a vox-analyzer checkout
```

## Usage

Pin a commit in an editor extension:

```toml
[grammars.vox]
repository = "https://github.com/MimiRabbit87/vox-grammar"
rev = "0bd12e8033b455715514949c55f9931bb219c486"
```

## License

MIT. Vox itself is Copyright (c) 2026 WatermelonJuiceCode.
