// @ts-nocheck
import { TSESLint, TSESTree } from '@typescript-eslint/utils';

type MessageIds = 'reorderImports';
type Options = [{
    sortSpecifiersByLength?: boolean;
}];

type Scope = 'PRIVATE' | 'LOCAL';
type Subtype = 'SIDE_EFFECT' | 'DEFAULT' | 'NORMAL' | 'MULTILINE';

type Decorated = {
    moduleName: string;
    moduleLen: number;
    scope: Scope;
    subtype: Subtype;
    defaults: TSESTree.ImportDefaultSpecifier[];
    namespaces: TSESTree.ImportNamespaceSpecifier[];
    nameds: TSESTree.ImportSpecifier[];
    originalIndex: number;
};

function isRelativeModule(name: string): boolean {
    return name.startsWith('./') || name.startsWith('../') || name.startsWith('@/');
}
function getScope(moduleName: string): Scope {
    return isRelativeModule(moduleName) ? 'LOCAL' : 'PRIVATE';
}
function getImportedText(s: TSESTree.ImportSpecifier): string {
    const i = s.imported as TSESTree.Identifier | TSESTree.StringLiteral;
    return i.type === 'Identifier' ? (i as TSESTree.Identifier).name : String((i as TSESTree.StringLiteral).value);
}
function specifierDisplayLength(
    s: TSESTree.ImportSpecifier | TSESTree.ImportDefaultSpecifier | TSESTree.ImportNamespaceSpecifier
): number {
    if (s.type === 'ImportSpecifier') {
        const imported = getImportedText(s);
        const local = s.local.name;
        return imported === local ? imported.length : imported.length + 4 + local.length; // " as "
    }
    if (s.type === 'ImportNamespaceSpecifier') return 5 + s.local.name.length; // "* as "
    return s.local.name.length;
}
function formatNamedSpecifiers(
    specs: TSESTree.ImportSpecifier[],
    multiline: boolean,
    indent: string
): string {
    const parts = specs.map(s => {
        const imported = getImportedText(s);
        const local = s.local.name;
        return imported === local ? imported : `${imported} as ${local}`;
    });
    if (!multiline) return `{ ${parts.join(', ')} }`;
    const inner = parts.map(p => `${indent}${p},`).join('\n');
    return `{\n${inner}\n}`;
}
function buildImportTextFromParts(
    moduleName: string,
    defaults: TSESTree.ImportDefaultSpecifier[],
    namespaces: TSESTree.ImportNamespaceSpecifier[],
    nameds: TSESTree.ImportSpecifier[],
    forceMultilineNamed: boolean,
    sortSpecifiersByLength: boolean
): string {
    if (defaults.length === 0 && namespaces.length === 0 && nameds.length === 0) {
        return `import '${moduleName}';`;
    }
    const indent = '    ';
    const byLen = (a: any, b: any) => specifierDisplayLength(a) - specifierDisplayLength(b);
    if (sortSpecifiersByLength) {
        nameds.sort(byLen);
        namespaces.sort(byLen);
        defaults.sort(byLen);
    }
    const defaultPart = defaults.map(s => s.local.name).join(', ');
    const namespacePart = namespaces.map(s => `* as ${s.local.name}`).join(', ');
    const namedPart = nameds.length ? formatNamedSpecifiers(nameds, forceMultilineNamed, indent) : '';
    const leftPieces = [defaultPart, namespacePart, namedPart].filter(Boolean);
    const left = leftPieces.join(', ');
    return `import ${left} from '${moduleName}';`;
}

const rule: TSESLint.RuleModule<MessageIds, Options> = {
    meta: {
        type: 'suggestion',
        docs: {
            description:
                'Sort imports into PRIVATE/LOCAL blocks and SIDE_EFFECT/DEFAULT/NORMAL/MULTILINE subgroups, with a blank line between blocks.',
        },
        fixable: 'code',
        messages: {
            reorderImports: 'Reorder imports according to the project convention.',
        },
        schema: [{
            type: 'object',
            properties: {
                sortSpecifiersByLength: { type: 'boolean' },
            },
            additionalProperties: false,
        }],
    },

    create(context) {
        const sourceCode = context.getSourceCode();
        const options = context.options[0] ?? {};
        const sortSpecifiersByLength = options.sortSpecifiersByLength ?? true;

        return {
            Program(program) {
                const imports = program.body.filter(
                    (n): n is TSESTree.ImportDeclaration => n.type === 'ImportDeclaration'
                );
                if (imports.length === 0) return;

                const decorated: Decorated[] = [];

                imports.forEach((node, idx) => {
                    const moduleName = String(node.source.value ?? '');
                    const moduleLen = moduleName.length;
                    const scope = getScope(moduleName);
                    const defaults = node.specifiers.filter(s => s.type === 'ImportDefaultSpecifier') as TSESTree.ImportDefaultSpecifier[];
                    const namespaces = node.specifiers.filter(s => s.type === 'ImportNamespaceSpecifier') as TSESTree.ImportNamespaceSpecifier[];
                    const nameds = node.specifiers.filter(s => s.type === 'ImportSpecifier') as TSESTree.ImportSpecifier[];

                    const nodeText = sourceCode.getText(node);
                    const multilineNamed = /\n/.test(nodeText) || nameds.length >= 3;
                    const hasDefault = defaults.length > 0;
                    const hasAnyNamed = nameds.length > 0 || namespaces.length > 0;

                    if (!hasDefault && !hasAnyNamed) {
                        decorated.push({
                            moduleName, moduleLen, scope, subtype: 'SIDE_EFFECT',
                            defaults: [], namespaces: [], nameds: [], originalIndex: idx
                        });
                    } else if (hasDefault && !hasAnyNamed) {
                        decorated.push({
                            moduleName, moduleLen, scope, subtype: 'DEFAULT',
                            defaults: defaults.slice(), namespaces: [], nameds: [], originalIndex: idx
                        });
                    } else if (!hasDefault && hasAnyNamed) {
                        decorated.push({
                            moduleName, moduleLen, scope,
                            subtype: nameds.length > 0 && multilineNamed ? 'MULTILINE' : 'NORMAL',
                            defaults: [], namespaces: namespaces.slice(), nameds: nameds.slice(), originalIndex: idx
                        });
                    } else {
                        decorated.push({
                            moduleName, moduleLen, scope, subtype: 'DEFAULT',
                            defaults: defaults.slice(), namespaces: [], nameds: [], originalIndex: idx
                        });
                        decorated.push({
                            moduleName, moduleLen, scope,
                            subtype: nameds.length > 0 && multilineNamed ? 'MULTILINE' : 'NORMAL',
                            defaults: [], namespaces: namespaces.slice(), nameds: nameds.slice(), originalIndex: idx + 0.5
                        });
                    }
                });

                const scopes: Scope[] = ['PRIVATE', 'LOCAL'];
                const subtypes: Subtype[] = ['SIDE_EFFECT', 'DEFAULT', 'NORMAL', 'MULTILINE'];
                const buckets: Record<Scope, Record<Subtype, Decorated[]>> = {
                    PRIVATE: { SIDE_EFFECT: [], DEFAULT: [], NORMAL: [], MULTILINE: [] },
                    LOCAL: { SIDE_EFFECT: [], DEFAULT: [], NORMAL: [], MULTILINE: [] },
                };
                for (const d of decorated) buckets[d.scope][d.subtype].push(d);

                function measureImportLength(
                    d: Decorated,
                    sortSpecifiersByLength: boolean
                ): number {
                    const forceMultiline = d.subtype === 'MULTILINE';
                    const text = buildImportTextFromParts(
                        d.moduleName,
                        d.defaults.slice(),
                        d.namespaces.slice(),
                        d.nameds.slice(),
                        forceMultiline,
                        sortSpecifiersByLength
                    );
                    return text.length;
                }

                const byInside = (a: Decorated, b: Decorated) => {
                    const lenA = measureImportLength(a, sortSpecifiersByLength);
                    const lenB = measureImportLength(b, sortSpecifiersByLength);
                    if (lenA !== lenB) return lenA - lenB;

                    const segsA = a.moduleName.split('/').length;
                    const segsB = b.moduleName.split('/').length;
                    if (segsA !== segsB) return segsA - segsB;

                    const last = (s: string) => s.split('/').pop() ?? s;
                    const cmp = last(a.moduleName).localeCompare(last(b.moduleName));
                    if (cmp !== 0) return cmp;

                    return a.originalIndex - b.originalIndex;
                };

                for (const sc of scopes) for (const st of subtypes) buckets[sc][st].sort(byInside);

                const lines: string[] = [];
                let emittedBlocks = 0;

                for (const sc of scopes) {
                    for (const st of subtypes) {
                        const arr = buckets[sc][st];
                        if (arr.length === 0) continue;

                        if (emittedBlocks > 0) lines.push('');

                        for (const d of arr) {
                            const forceMultiline = d.subtype === 'MULTILINE';
                            const line = buildImportTextFromParts(
                                d.moduleName,
                                d.defaults.slice(),
                                d.namespaces.slice(),
                                d.nameds.slice(),
                                forceMultiline,
                                sortSpecifiersByLength
                            );
                            lines.push(line);
                        }
                        emittedBlocks++;
                    }
                }

                const rewritten = lines.join('\n');

                const first = imports[0];
                const last = imports[imports.length - 1];
                const range: TSESLint.AST.Range = [first.range[0], last.range[1]];
                const trailing = sourceCode.text.slice(last.range[1], last.range[1] + 1) === '\n' ? '' : '\n';

                const currentChunk = sourceCode.text.slice(range[0], range[1]).trim();
                if (currentChunk === rewritten.trim()) return;

                context.report({
                    node: program,
                    messageId: 'reorderImports',
                    fix(fixer) {
                        return fixer.replaceTextRange(range, `${rewritten}${trailing}`);
                    },
                });
            },
        };
    },
};

export default rule;
