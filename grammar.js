/**
 * Tree-sitter grammar for the Vox language (compiler 2.1.0).
 *
 * The grammar mirrors `src/parser/parser.ts` of the language server. It is
 * intentionally permissive about expression forms: the language server owns
 * semantic validation, the grammar only has to produce a stable syntax tree for
 * highlighting, brackets, indentation and the outline.
 */
module.exports = grammar({
    name: "vox",

    extras: ($) => [/\s/, $.line_comment, $.block_comment, $.doc_comment],

    word: ($) => $.identifier,

    conflicts: ($) => [
        [$.type_segment, $._expression],
        [$.function_declaration, $._expression],
        [$.new_expression],
        [$.named_type],
        [$.type_name],
        [$.function_declaration, $.type_segment, $._expression],
        [$.friend_declaration, $.modifiers],
        [$.function_type, $._type],
        [$.type_segment, $._expression, $.lambda_parameter],
        [$.function_declaration, $.type_segment],
        [$.parameter, $._type],
        [$.type_segment, $.lambda_parameter],
        [$.lambda_expression, $.ternary_expression],
        [$.variable_accessors],
        [$.list_comprehension],
        [$.function_type, $.lambda_parameter],
        [$.lambda_expression, $.conversion_expression],
        [$.lambda_expression, $.call_expression],
        [$.lambda_expression, $.generic_call_expression],
        [$.lambda_expression, $.parenthesized_expression],
        [$.lambda_parameter, $._expression],
        [$.lambda_parameter_list, $.argument_list],

    ],

    rules: {
        source_file: ($) => repeat($._item),

        line_comment: (_) => token(seq("//", /.*/)),

        block_comment: (_) => token(seq("/*", /[^*]*\*+([^/*][^*]*\*+)*/, "/")),

        doc_comment: (_) => token(seq("/-", repeat(choice(/[^-]/, seq("-", /[^\/]/))), "-/")),

        identifier: (_) => /[A-Za-z_][A-Za-z0-9_]*/,

        number: (_) => token(choice(
            /0[xX][0-9a-fA-F]+/,
            /0[bB][01]+/,
            /\d+\.\d+([eE][+-]?\d+)?/,
            /\d+[eE][+-]?\d+/,
            /\d+/,
        )),

        string: (_) => token(choice(
            seq('"', repeat(choice(/[^"\\\n]/, /\\./)), '"'),
            seq("'", repeat(choice(/[^'\\\n]/, /\\./)), "'"),
        )),

        raw_string: (_) => token(seq('@"', repeat(/[^"]|""/), '"')),

        interpolated_string: (_) => token(seq('$"', repeat(choice(/[^"\\]/, /\\./)), '"')),

        // ------------------------------------------------------------------
        // Declarations
        // ------------------------------------------------------------------

        _item: ($) => choice(
            $.using_declaration,
            $.from_import_declaration,
            $.class_declaration,
            $.enum_declaration,
            $.namespace_declaration,
            $.extern_block,
            $.signal_declaration,
            $.function_declaration,
            $.friend_declaration,
            $.block,
            $.statement,
        ),

        using_declaration: ($) => seq(
            "using",
            sep1(choice(".", "/"), choice($.identifier, alias("List", $.identifier), alias("Dict", $.identifier))),
            optional(".*"),
            ";",
        ),

        // 2.3.0: from <module> using a, b; / from .sub using *;
        from_import_declaration: ($) => seq(
            "from",
            repeat1(choice($.identifier, alias("List", $.identifier), alias("Dict", $.identifier), ".", "/")),
            "using",
            choice(
                "*",
                seq(optional("("), sep1(",", $.identifier), optional(","), optional(")")),
            ),
            ";",
        ),

        // 2.4.0: friend hp : read; / friend * : read, write;
        friend_declaration: ($) => seq(
            "friend",
            choice("*", sep1(",", $.identifier)),
            optional(seq(":", sep1(",", $.identifier))),
            ";",
        ),

        attributes: ($) => repeat1($.attribute),

        modifiers: ($) => repeat1(choice(
            "public", "private", "protected", "static", "abstract", "override",
            "const", "friend", "modify", "weak", "async",
        )),
        attribute: ($) => seq("@", $.identifier, optional($.argument_list)),

        template_prefix: ($) => seq(
            "template",
            "<",
            sep1(",", seq("typename", $.identifier)),
            ">",
        ),

        namespace_declaration: ($) => seq(
            optional($.attributes),
            optional($.modifiers),
            "namespace",
            $.identifier,
            $.block,
        ),

        extern_block: ($) => seq(
            "extern",
            $.block,
        ),

        signal_declaration: ($) => seq(
            "signal",
            $.identifier,
            $.parameter_list,
            ";",
        ),

        enum_declaration: ($) => seq(
            optional($.attributes),
            "enum",
            field("name", $.identifier),
            optional(seq(":", $._type)),
            "{",
            optional(seq(sep1(",", $.enum_member), optional(","))),
            "}",
        ),

        enum_member: ($) => seq(field("name", $.identifier), optional(seq("=", $._expression))),

        class_declaration: ($) => seq(
            optional($.attributes),
            optional($.template_prefix),
            // `abstract class Shape`, `modify class`, `public class`, ...
            optional($.modifiers),
            optional(choice("CanAppend", "Append")),
            choice("class", "struct", "interface"),
            field("name", $.identifier),
            optional($.type_parameters),
            optional(seq("(", sep1(",", $._type), ")")),
            optional(seq(":", sep1(",", $._type))),
            $.block,
        ),

        type_parameters: ($) => seq("<", sep1(",", $.identifier), ">"),

        function_declaration: ($) => seq(
            optional($.attributes),
            optional($.template_prefix),
            optional($.modifiers),
            optional($.type_parameters),
            optional(field("returnType", choice($._type, $.self))),
            field("name", $.identifier),
            $.parameter_list,
            optional("const"),
            optional(seq("->", $._type)),
            // 2.3.0: `T f(...) return expr;` expression body
            choice(";", $.block, $.return_statement),
        ),

        constraint: ($) => seq("->", sep1("&", $.constraint_term)),

        constraint_term: ($) => seq($._type, optional(seq("[", sep1(",", $._expression), "]"))),

        declarator: ($) => seq(
            field("name", $.identifier),
            optional($.variable_accessors),
            optional(seq("->", $.constraint_term)),
            optional(seq("=", $._expression)),
        ),

        // 2.4.0: `int count : read, write;` / `int x : read { ... }, write { ... } = 0;`
        variable_accessors: ($) => seq(":", sep1(",", $.variable_accessor)),
        variable_accessor: ($) => seq(field("accessor", $.identifier), optional($.block)),

        parameter_list: ($) => seq("(", optional(seq(sep1(",", choice($.parameter, $.parameter_marker)), optional(","))), ")"),

        parameter_marker: (_) => seq(optional("modify"), choice("*", "/")),

        parameter: ($) => seq(
            optional("*"),
            optional("modify"),
            optional("ref"),
            field("type", choice($._type, $.function_type)),
            optional("&"),
            field("name", $.identifier),
            optional($.constraint),
            optional(seq("=", $._expression)),
        ),

        // ------------------------------------------------------------------
        // Types
        // ------------------------------------------------------------------

        _simple_type: ($) => choice(
            $.primitive_type,
            $.named_type,
        ),

        _type: ($) => choice(
            $._simple_type,
            $.array_type,
            $.tuple_type,
            $.function_type,
        ),

        tuple_type: ($) => seq("tuple", "[", sep1(",", $._type), "]"),

        function_type: ($) => seq(
            $._simple_type,
            "(",
            optional(seq(sep1(",", $._type), optional(","))),
            ")",
        ),

        primitive_type: (_) => choice(
            "int", "int8", "int16", "int32", "int64",
            "uint8", "uint16", "uint32", "uint64",
            "byte", "float", "double", "string", "bool", "char", "void", "any",
        ),

        named_type: ($) => seq(
            $.type_name,
            optional($.type_arguments),
            optional("?"),
        ),

        type_name: ($) => seq($.type_segment, repeat(seq(".", $.type_segment))),

        type_segment: ($) => alias($.identifier, $.type_identifier),

        type_arguments: ($) => seq("<", optional(sep1(",", $._type)), ">"),

        array_type: ($) => prec(2, seq($._simple_type, repeat1("[]"))),

        // ------------------------------------------------------------------
        // Statements
        // ------------------------------------------------------------------

        statement: ($) => choice(
            $.if_statement,
            $.while_statement,
            $.do_while_statement,
            $.for_statement,
            $.foreach_statement,
            $.switch_statement,
            $.try_statement,
            $.with_statement,
            $.return_statement,
            $.raise_statement,
            $.break_statement,
            $.continue_statement,
            $.variable_declaration,
            $.expression_statement,
        ),

        block: ($) => seq("{", repeat($._item), "}"),

        _body: ($) => choice($.block, $.statement),

        variable_declaration: ($) => seq(
            optional($.attributes),
            optional($.modifiers),
            $._type,
            sep1(",", $.declarator),
            ";",
        ),

        expression_statement: ($) => seq($._expression, ";"),

        if_statement: ($) => prec.right(1, seq(
            "if",
            "(",
            $._expression,
            ")",
            $._body,
            optional(seq("else", $._body)),
        )),

        while_statement: ($) => seq("while", "(", $._expression, ")", $._body),

        do_while_statement: ($) => seq("do", $._body, "while", "(", $._expression, ")", ";"),

        for_statement: ($) => seq(
            "for",
            "(",
            optional($.variable_declaration),
            optional($._expression),
            ";",
            optional($._expression),
            ")",
            $._body,
        ),

        foreach_statement: ($) => seq(
            "foreach",
            "(",
            optional($._type),
            sep1(",", $.identifier),
            ";",
            sep1(",", $.identifier),
            "in",
            sep1(",", $._expression),
            ")",
            $._body,
        ),

        switch_statement: ($) => seq(
            "switch",
            "(",
            $._expression,
            ")",
            "{",
            repeat($.case_clause),
            "}",
        ),

        case_clause: ($) => seq(
            choice(seq("case", $._expression), "default"),
            optional(seq("when", $._type)),
            ":",
            repeat($._item),
        ),

        try_statement: ($) => prec.right(1, seq(
            "try",
            $.block,
            repeat($.catch_clause),
            optional(seq("finally", $.block)),
        )),

        catch_clause: ($) => prec(2, seq(
            "catch",
            optional(seq("(", optional($._type), optional($.identifier), ")")),
            $._body,
        )),

        with_statement: ($) => seq("with", $._expression, $.block),

        return_statement: ($) => seq("return", optional($._expression), ";"),
        raise_statement: ($) => seq("raise", $._expression, ";"),
        break_statement: (_) => seq("break", ";"),
        continue_statement: (_) => seq("continue", ";"),

        // ------------------------------------------------------------------
        // Expressions
        // ------------------------------------------------------------------

        _expression: ($) => choice(
            $.assignment_expression,
            $.ternary_expression,
            $.binary_expression,
            $.unary_expression,
            $.postfix_expression,
            $.cast_expression,
            $.new_expression,
            $.call_expression,
            $.member_expression,
            $.index_expression,
            $.parenthesized_expression,
            $.conversion_expression,
            $.generic_call_expression,
            $.lambda_expression,
            $.array_literal,
            $.list_comprehension,
            $.collection_literal,
            $.tuple_literal,
            $.identifier,
            $.number,
            $.string,
            $.raw_string,
            $.interpolated_string,
            $.boolean,
            $.null,
            $.self,
            $.super,
        ),

        // 2.x lambda: `(int x) => x + 1`, `int(int x) => ref { ... }`
        lambda_expression: ($) => prec(18, seq(
            optional(field("returnType", choice($._simple_type, $.tuple_type, $.self))),
            $.lambda_parameter_list,
            $.lambda_tail,
        )),

        lambda_parameter_list: ($) => seq("(", optional(seq(sep1(",", $.lambda_parameter), optional(","))), ")"),

        lambda_parameter: ($) => choice(
            $.identifier,
            seq($._type, optional($.identifier)),
            seq($._type, "(", $.identifier, ")"),
        ),

        // 2.0.0 comprehension + 2.4.0 typed assignment clauses.
        list_comprehension: ($) => prec(3, seq(
            "[",
            field("result", $._expression),
            ";",
            choice(
                seq("(", sep1(",", seq($._type, sep1(",", $.identifier))), ";", sep1(",", $.comprehension_shared_clause), ")"),
                sep1(",", $.comprehension_clause),
            ),
            repeat(seq(";")),
            optional(seq("when", $._expression)),
            repeat(seq(";")),
            optional(seq("while", $._expression)),
            repeat(seq(";")),
            "]",
        )),

        comprehension_clause: ($) => seq(
            $._type,
            field("name", $.identifier),
            field("kind", choice("in", "=")),
            $._expression,
        ),
        comprehension_shared_clause: ($) => seq(
            field("name", $.identifier),
            field("kind", choice("in", "=")),
            $._expression,
        ),

        boolean: (_) => choice("true", "false"),
        null: (_) => "null",
        self: (_) => "self",
        super: (_) => "super",

        assignment_expression: ($) => prec.right(1, seq(
            $._expression,
            choice("=", "+=", "-=", "*=", "/=", "%="),
            $._expression,
        )),

        ternary_expression: ($) => prec.right(2, seq($._expression, "?", $._expression, ":", $._expression)),

        binary_expression: ($) => {
            const table = [
                [prec.left, 4, "||"],
                [prec.left, 5, "&&"],
                [prec.left, 6, "|"],
                [prec.left, 7, "^"],
                [prec.left, 8, "&"],
                [prec.left, 9, choice("==", "!=")],
                [prec.left, 10, choice("<", ">", "<=", ">=", "is")],
                [prec.left, 11, choice("<<", ">>")],
                [prec.left, 12, choice("+", "-")],
                [prec.left, 13, choice("*", "/", "%")],
                [prec.right, 3, "??"],
            ];
            return choice(...table.map(([fn, precedence, operator]) =>
                fn(precedence, seq($._expression, field("operator", operator), $._expression)),
            ));
        },

        unary_expression: ($) => prec(14, seq(
            choice("!", "-", "+", "~", "++", "--", "typeof", "ref", "await", "delete"),
            $._expression,
        )),

        postfix_expression: ($) => prec(15, seq($._expression, choice("++", "--"))),

        cast_expression: ($) => prec(14, seq("(", $._simple_type, ")", $._expression)),

        new_expression: ($) => prec(14, seq("new", choice($.primitive_type, $.named_type, $.array_type), optional($.argument_list))),

        call_expression: ($) => prec(15, seq($._expression, $.argument_list, optional($.lambda_tail))),

        conversion_expression: ($) => prec(16, seq($.primitive_type, $.argument_list, optional($.lambda_tail))),

        // `rest => [ref] (block | expr)` — shared by `(params) => ...` and the
        // `RetType(params) => ...` form that starts like a call.
        lambda_tail: ($) => prec.right(18, seq("=>", optional("ref"), choice($.block, $._expression))),

        generic_call_expression: ($) => prec(16, seq($.type_name, $.type_arguments, $.argument_list, optional($.lambda_tail))),

        member_expression: ($) => prec(15, seq($._expression, ".", $.identifier)),

        index_expression: ($) => prec(15, seq($._expression, "[", $._expression, "]")),

        parenthesized_expression: ($) => seq("(", $._expression, ")"),

        // Call arguments and lambda parameters share the parenthesised list;
        // `Type name` entries are the lambda-parameter form of a call-like head
        // (`void(Window w) => ...`), so the two parse without ambiguity.
        argument_list: ($) => seq("(", optional(seq(sep1(",", choice($._expression, $.typed_argument)), optional(","))), ")"),

        typed_argument: ($) => seq($._type, field("name", $.identifier)),

        array_literal: ($) => seq("[", optional(seq(sep1(",", $._expression), optional(","))), "]"),

        collection_literal: ($) => prec(1, seq(
            "{",
            optional(seq(sep1(",", choice($.dict_entry, $._expression)), optional(","))),
            "}",
        )),

        dict_entry: ($) => seq($._expression, ":", $._expression),

        tuple_literal: ($) => seq("(", $._expression, ",", sep1(",", $._expression), ")"),
    },
});

function sep1(separator, rule) {
    return seq(rule, repeat(seq(separator, rule)));
}
