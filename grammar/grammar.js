// Lexical (flat, non-structural) Tree-sitter grammar for Alan.
//
// This intentionally does not model Alan's real nested structure (blocks,
// expressions, sections). It exists to drive syntax highlighting only - the
// actual language intelligence (diagnostics, completion, hover, goto-def,
// references, symbols) comes from the real Alan language server over LSP.
// Token choices are ported from AlanForVSCode's alan.tmLanguage.json, kept
// to a curated core set rather than that file's full ~900-word keyword
// alternation.

// Curated top-level section headers (subset of alan.tmLanguage.json's
// `storage.alan` list - single-word entries only; multi-word phrases like
// "system instances" are skipped in this flat-token grammar).
// Also covers the widget expression DSL's own top-level sections (binds,
// render, controls, expressions) - confirmed against real files in the
// webclient repo (src/auto-webclient/.../widgets/*.alan).
const SECTION_KEYWORDS = [
  'windows', 'webservers', 'view', 'users', 'systems', 'settings',
  'servers', 'root', 'roles', 'reporting', 'query', 'phrases',
  'permissions', 'languages', 'keywords', 'interfaces', 'interface',
  'binds', 'render', 'controls', 'expressions', 'component-types',
];

// Curated common declaration/value words (small subset of
// alan.tmLanguage.json's `entity` list, extended with words confirmed
// high-frequency in real webclient widget/schema files: switch, as,
// control, set, default, let, argument, mutable, using, where, defines,
// required, self).
const COMMON_KEYWORDS = [
  'if', 'else', 'then', 'true', 'false', 'empty', 'none', 'default',
  'unique', 'key', 'index', 'derived', 'initial', 'static', 'dynamic',
  'ascending', 'descending', 'and', 'or', 'not', 'in', 'is',
  'switch', 'as', 'set', 'let', 'argument', 'mutable', 'using', 'where',
  'defines', 'required', 'self',
];

// Primitive/support types, from alan.tmLanguage.json's `support` list.
const TYPES = [
  'variant', 'text', 'stategroup', 'sparsematrix', 'reference-set',
  'reference', 'primitive', 'plural', 'number', 'natural', 'matrix',
  'libraries', 'integer', 'group', 'file', 'dictionary', 'densematrix',
  'component', 'command', 'compound', 'combinator', 'collection', 'alan',
  'action', 'boolean', 'enum',
];

// Operators/punctuation, from alan.tmLanguage.json's `steps`,
// `keyword.operator.comparison`, and `punctuation.separator.key-value`
// patterns, deduplicated. Longest-first purely for readability - Tree-sitter
// resolves overlaps by longest match regardless of declaration order.
const OPERATORS = [
  '??^', '*&#', '@%^', '@?^', '...',
  '<=', '>=', '==', '<>', '=>', '->', '~>', '&&', '::', '<-', '<~',
  '$^', '+^', '%^', '%}', '<<', '>>', '&^', '*&', '**', '.^', '.>', '.}',
  '?|', '?^', '--', '!&',
  '~', '=', ':', '$', '|', '+', '^', '`', '%', '#', '<', '>', '&', '/',
  '*', '@', '.', '?', '!', ',', '-',
];

const BRACKETS = ['{', '}', '[', ']', '(', ')'];

module.exports = grammar({
  name: 'alan',

  extras: $ => [/\s/, $.comment_line, $.comment_block],

  rules: {
    source_file: $ => repeat($._token),

    _token: $ => choice(
      $.string_double,
      $.string_single,
      $.number,
      $.keyword,
      $.type,
      $.bracket,
      $.operator,
      $.identifier,
    ),

    comment_line: $ => token(seq('//', /.*/)),
    comment_block: $ => token(seq('/*', /[^*]*\*+([^/*][^*]*\*+)*/, '/')),

    string_double: $ => token(seq('"', repeat(choice(/[^"\\]/, /\\./)), '"')),
    string_single: $ => token(seq("'", repeat(choice(/[^'\\]/, /\\./)), "'")),

    number: $ => /[0-9]+/,

    keyword: $ => choice(...SECTION_KEYWORDS, ...COMMON_KEYWORDS),
    type: $ => choice(...TYPES),
    bracket: $ => choice(...BRACKETS),
    operator: $ => choice(...OPERATORS),

    identifier: $ => /[A-Za-z_$][A-Za-z0-9_\-]*/,
  },
});
