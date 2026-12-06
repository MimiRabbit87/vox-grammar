# tree-sitter-vox

Tree-sitter grammar for the [Vox language](https://github.com/WatermelonJuiceCode/VoxlanguageCompiler)
(compiler 2.1.0), used by the [Zed extension](https://github.com/MimiRabbit87/vox-zed) and by the
[vox-analyzer](https://github.com/MimiRabbit87/vox-analyzer) grammar check.

> [!IMPORTANT]
> **AI-assisted project.** The grammar and its queries were written with AI coding agents
> (DeepSeek Harness + a deepseek model), validated against the Vox 2.1.0 standard library.
> Expect AI-typical rough edges — issues and pull requests are welcome.

## What it covers

Classes, structs, interfaces, enums, namespaces, generics (`template <typename T>`), attributes,
`signal`, `Append`/`CanAppend`, `weak`, `abstract`, `const` methods, `foreach`, `switch` with
`when` guards and type guards, tuples, nullables, `ref`/`rest` parameters, string interpolation
(`$"..."`) and raw strings (`@"..."`).

Everything in `Lib/Code` of the 2.1.0 compiler parses with zero ERROR/MISSING nodes.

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
