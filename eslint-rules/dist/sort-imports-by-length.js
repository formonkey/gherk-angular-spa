"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
function isRelativeModule(name) {
    return name.startsWith('./') || name.startsWith('../') || name.startsWith('@/');
}
function getScope(moduleName) {
    return isRelativeModule(moduleName) ? 'LOCAL' : 'PRIVATE';
}
function getImportedText(s) {
    const i = s.imported;
    return i.type === 'Identifier' ? i.name : String(i.value);
}
function specifierDisplayLength(s) {
    if (s.type === 'ImportSpecifier') {
        const imported = getImportedText(s);
        const local = s.local.name;
        return imported === local ? imported.length : imported.length + 4 + local.length; // " as "
    }
    if (s.type === 'ImportNamespaceSpecifier')
        return 5 + s.local.name.length; // "* as "
    return s.local.name.length;
}
function formatNamedSpecifiers(specs, multiline, indent) {
    const parts = specs.map(s => {
        const imported = getImportedText(s);
        const local = s.local.name;
        return imported === local ? imported : `${imported} as ${local}`;
    });
    if (!multiline)
        return `{ ${parts.join(', ')} }`;
    const inner = parts.map(p => `${indent}${p},`).join('\n');
    return `{\n${inner}\n}`;
}
function buildImportTextFromParts(moduleName, defaults, namespaces, nameds, forceMultilineNamed, sortSpecifiersByLength) {
    if (defaults.length === 0 && namespaces.length === 0 && nameds.length === 0) {
        return `import '${moduleName}';`;
    }
    const indent = '    ';
    const byLen = (a, b) => specifierDisplayLength(a) - specifierDisplayLength(b);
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
const rule = {
    meta: {
        type: 'suggestion',
        docs: {
            description: 'Sort imports into PRIVATE/LOCAL blocks and SIDE_EFFECT/DEFAULT/NORMAL/MULTILINE subgroups, with a blank line between blocks.',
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
        var _a, _b;
        const sourceCode = context.getSourceCode();
        const options = (_a = context.options[0]) !== null && _a !== void 0 ? _a : {};
        const sortSpecifiersByLength = (_b = options.sortSpecifiersByLength) !== null && _b !== void 0 ? _b : true;
        return {
            Program(program) {
                const imports = program.body.filter((n) => n.type === 'ImportDeclaration');
                if (imports.length === 0)
                    return;
                const decorated = [];
                imports.forEach((node, idx) => {
                    var _a;
                    const moduleName = String((_a = node.source.value) !== null && _a !== void 0 ? _a : '');
                    const moduleLen = moduleName.length;
                    const scope = getScope(moduleName);
                    const defaults = node.specifiers.filter(s => s.type === 'ImportDefaultSpecifier');
                    const namespaces = node.specifiers.filter(s => s.type === 'ImportNamespaceSpecifier');
                    const nameds = node.specifiers.filter(s => s.type === 'ImportSpecifier');
                    const nodeText = sourceCode.getText(node);
                    const multilineNamed = /\n/.test(nodeText) || nameds.length >= 3;
                    const hasDefault = defaults.length > 0;
                    const hasAnyNamed = nameds.length > 0 || namespaces.length > 0;
                    if (!hasDefault && !hasAnyNamed) {
                        decorated.push({
                            moduleName, moduleLen, scope, subtype: 'SIDE_EFFECT',
                            defaults: [], namespaces: [], nameds: [], originalIndex: idx
                        });
                    }
                    else if (hasDefault && !hasAnyNamed) {
                        decorated.push({
                            moduleName, moduleLen, scope, subtype: 'DEFAULT',
                            defaults: defaults.slice(), namespaces: [], nameds: [], originalIndex: idx
                        });
                    }
                    else if (!hasDefault && hasAnyNamed) {
                        decorated.push({
                            moduleName, moduleLen, scope,
                            subtype: nameds.length > 0 && multilineNamed ? 'MULTILINE' : 'NORMAL',
                            defaults: [], namespaces: namespaces.slice(), nameds: nameds.slice(), originalIndex: idx
                        });
                    }
                    else {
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
                const scopes = ['PRIVATE', 'LOCAL'];
                const subtypes = ['SIDE_EFFECT', 'DEFAULT', 'NORMAL', 'MULTILINE'];
                const buckets = {
                    PRIVATE: { SIDE_EFFECT: [], DEFAULT: [], NORMAL: [], MULTILINE: [] },
                    LOCAL: { SIDE_EFFECT: [], DEFAULT: [], NORMAL: [], MULTILINE: [] },
                };
                for (const d of decorated)
                    buckets[d.scope][d.subtype].push(d);
                function measureImportLength(d, sortSpecifiersByLength) {
                    const forceMultiline = d.subtype === 'MULTILINE';
                    const text = buildImportTextFromParts(d.moduleName, d.defaults.slice(), d.namespaces.slice(), d.nameds.slice(), forceMultiline, sortSpecifiersByLength);
                    return text.length;
                }
                const byInside = (a, b) => {
                    const lenA = measureImportLength(a, sortSpecifiersByLength);
                    const lenB = measureImportLength(b, sortSpecifiersByLength);
                    if (lenA !== lenB)
                        return lenA - lenB;
                    const segsA = a.moduleName.split('/').length;
                    const segsB = b.moduleName.split('/').length;
                    if (segsA !== segsB)
                        return segsA - segsB;
                    const last = (s) => { var _a; return (_a = s.split('/').pop()) !== null && _a !== void 0 ? _a : s; };
                    const cmp = last(a.moduleName).localeCompare(last(b.moduleName));
                    if (cmp !== 0)
                        return cmp;
                    return a.originalIndex - b.originalIndex;
                };
                for (const sc of scopes)
                    for (const st of subtypes)
                        buckets[sc][st].sort(byInside);
                const lines = [];
                let emittedBlocks = 0;
                for (const sc of scopes) {
                    for (const st of subtypes) {
                        const arr = buckets[sc][st];
                        if (arr.length === 0)
                            continue;
                        if (emittedBlocks > 0)
                            lines.push('');
                        for (const d of arr) {
                            const forceMultiline = d.subtype === 'MULTILINE';
                            const line = buildImportTextFromParts(d.moduleName, d.defaults.slice(), d.namespaces.slice(), d.nameds.slice(), forceMultiline, sortSpecifiersByLength);
                            lines.push(line);
                        }
                        emittedBlocks++;
                    }
                }
                const rewritten = lines.join('\n');
                const first = imports[0];
                const last = imports[imports.length - 1];
                const range = [first.range[0], last.range[1]];
                const trailing = sourceCode.text.slice(last.range[1], last.range[1] + 1) === '\n' ? '' : '\n';
                const currentChunk = sourceCode.text.slice(range[0], range[1]).trim();
                if (currentChunk === rewritten.trim())
                    return;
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
exports.default = rule;
