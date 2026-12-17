import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { beforeAll, describe, expect, it } from 'vitest';

/*
 * Everything a component's props need is importable from the package: every
 * type a `*Props` interface names (its own, or the behavior engine's) is
 * exported from the root and from a category subpath, and every `*Props`
 * type and `*Strings` helper a component file exports is exported from its
 * category subpath and the root. The component files are found on disk, not
 * through the barrels, so a component left out of every barrel fails too (#162).
 */
const pkg = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const categories = ['form', 'layout', 'navigation', 'data', 'feedback', 'utility', 'ai'] as const;
const entries: Record<string, string> = {
  root: 'src/index.ts',
  ...Object.fromEntries(categories.map((c) => [c, `src/components/${c}/index.ts`])),
};

/** Every component source file, found on disk rather than through the barrels. */
function componentFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return componentFiles(full);
    return /\.tsx?$/.test(entry.name) && entry.name !== 'index.ts' ? [full] : [];
  });
}

/** Whether a symbol is marked `@internal`: shared between components, not part of the API. */
function isInternal(symbol: ts.Symbol): boolean {
  return (symbol.declarations ?? []).some((declaration) =>
    ts.getJSDocTags(declaration).some((tag) => tag.tagName.text === 'internal'),
  );
}

/** Generic helpers the props use that aren't part of the API. */
const INTERNAL_TYPES = new Set(['PartClasses']);

let program: ts.Program;
let checker: ts.TypeChecker;
const exportsCache = new Map<string, Set<string>>();

function exportsOf(entry: string): Set<string> {
  let names = exportsCache.get(entry);
  if (!names) {
    const source = program.getSourceFile(path.join(pkg, entries[entry]!))!;
    const symbol = checker.getSymbolAtLocation(source)!;
    names = new Set(checker.getExportsOfModule(symbol).map((s) => s.name));
    exportsCache.set(entry, names);
  }
  return names;
}

/** Whether a declaration is the package's own or the behavior engine's. */
function isOurs(file: string): boolean {
  return (
    (file.startsWith(path.join(pkg, 'src')) && !file.includes('node_modules')) ||
    file.includes('@artisanpack-ui/behavior')
  );
}

function resolve(symbol: ts.Symbol | undefined): ts.Symbol | undefined {
  return symbol && symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
}

/** The names of the package and behavior types a props interface refers to. */
function referencedTypes(propsSymbol: ts.Symbol): Set<string> {
  const names = new Set<string>();
  const type = checker.getDeclaredTypeOfSymbol(resolve(propsSymbol)!);
  for (const property of checker.getPropertiesOfType(type)) {
    for (const declaration of property.declarations ?? []) {
      if (!isOurs(declaration.getSourceFile().fileName)) continue;
      const typeNode = (declaration as ts.PropertySignature).type;
      if (!typeNode) continue;
      const visit = (node: ts.Node): void => {
        if (ts.isTypeReferenceNode(node)) {
          const symbol = resolve(checker.getSymbolAtLocation(node.typeName));
          const declared = symbol?.declarations?.[0];
          if (
            symbol &&
            declared &&
            !(symbol.flags & ts.SymbolFlags.TypeParameter) &&
            !INTERNAL_TYPES.has(symbol.name) &&
            isOurs(declared.getSourceFile().fileName)
          ) {
            names.add(symbol.name);
          }
        }
        ts.forEachChild(node, visit);
      };
      visit(typeNode);
    }
  }
  return names;
}

beforeAll(() => {
  const config = ts.getParsedCommandLineOfConfigFile(
    path.join(pkg, 'tsconfig.json'),
    {},
    { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => undefined },
  )!;
  program = ts.createProgram(
    [
      ...Object.values(entries).map((entry) => path.join(pkg, entry)),
      ...componentFiles(path.join(pkg, 'src/components')),
    ],
    config.options,
  );
  checker = program.getTypeChecker();
}, 60_000);

describe('the public exports', () => {
  it.each(categories)('export every type the %s props use', (category) => {
    const missing: string[] = [];
    for (const name of exportsOf(category)) {
      if (!name.endsWith('Props')) continue;
      const symbol = checker
        .getExportsOfModule(
          checker.getSymbolAtLocation(program.getSourceFile(path.join(pkg, entries[category]!))!)!,
        )
        .find((s) => s.name === name)!;
      for (const type of referencedTypes(symbol)) {
        const inSomeCategory = categories.some((c) => exportsOf(c).has(type));
        if (!exportsOf(category).has(type) && !inSomeCategory) {
          missing.push(`${type} (${name}) from @artisanpack-ui/react/${category}`);
        }
        // The AI components are only on their subpath.
        if (category !== 'ai' && !exportsOf('root').has(type)) {
          missing.push(`${type} (${name}) from @artisanpack-ui/react`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("export every component file's *Props and *Strings from its category and the root", () => {
    const missing: string[] = [];
    for (const source of program.getSourceFiles()) {
      const match = /\/src\/components\/([a-z]+)\//.exec(source.fileName);
      if (!match || !source.fileName.startsWith(pkg)) continue;
      const category = match[1]!;
      const symbol = checker.getSymbolAtLocation(source);
      if (!symbol) continue;
      for (const exported of checker.getExportsOfModule(symbol)) {
        const isStrings =
          /^[a-z]\w*Strings$/.test(exported.name) &&
          resolve(exported)!.flags & ts.SymbolFlags.Function;
        if (!isStrings && !/^[A-Z]\w*Props$/.test(exported.name)) continue;
        if (isInternal(resolve(exported)!)) continue;
        if (!exportsOf(category).has(exported.name)) {
          missing.push(`${exported.name} from @artisanpack-ui/react/${category}`);
        }
        if (category !== 'ai' && !exportsOf('root').has(exported.name)) {
          missing.push(`${exported.name} from @artisanpack-ui/react`);
        }
      }
    }
    expect(missing).toEqual([]);
  });
});
