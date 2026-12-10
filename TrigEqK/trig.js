/* ════════════════════════════════════════════════════════════════════
   trig.js — a tiny expression evaluator for TrigEqK
   Replaces math.js (~1.5 MB) with only what the app needs.

   Public API:
     Trig.compile(src)        → function (x) → number   (throws TrigError)
     Trig.evaluate(src, x)    → number

   Supported syntax
     numbers      2   0.5   .5   1e-3
     variable     x   (θ / theta are aliases)
     constants    pi  π  e
     operators    + - * / ^   (** also works), unary minus, implicit
                  multiplication: 2x, 2sin(x), (x+1)(x-1), x cos(x)
     postfix      °  (degrees → radians, e.g. sin(30°))
     functions    sin cos tan sec csc cosec cot
                  asin acos atan acot asec acsc (and arcsin… spellings)
                  sinh cosh tanh sqrt abs ln log exp
     textbook     sin^2(x)  sin²x   sin x   sin 2x   sin^-1(x) = asin(x)
   ════════════════════════════════════════════════════════════════════ */
(function (global) {
  "use strict";

  function TrigError(message, pos) {
    this.name = "TrigError";
    this.message = message;
    this.pos = pos;
  }
  TrigError.prototype = Object.create(Error.prototype);

  // ── Function table ────────────────────────────────────────────────
  var FUNCS = {
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    sec: function (v) { return 1 / Math.cos(v); },
    csc: function (v) { return 1 / Math.sin(v); },
    cot: function (v) { return Math.cos(v) / Math.sin(v); },
    asin: Math.asin,
    acos: Math.acos,
    atan: Math.atan,
    acot: function (v) { return Math.atan(1 / v); },
    asec: function (v) { return Math.acos(1 / v); },
    acsc: function (v) { return Math.asin(1 / v); },
    sinh: Math.sinh,
    cosh: Math.cosh,
    tanh: Math.tanh,
    sqrt: Math.sqrt,
    abs: Math.abs,
    ln: Math.log,
    log: Math.log10,
    exp: Math.exp,
  };
  var ALIASES = {
    cosec: "csc",
    arcsin: "asin",
    arccos: "acos",
    arctan: "atan",
    arccot: "acot",
    arcsec: "asec",
    arccsc: "acsc",
    theta: "x",
    "θ": "x",
    "π": "pi",
  };
  var INVERSE = { sin: "asin", cos: "acos", tan: "atan", cot: "acot", sec: "asec", csc: "acsc" };
  var CONSTS = { pi: Math.PI, e: Math.E };

  // Every word the tokenizer may recognise, longest first so that
  // "cosec" wins over "cos" and "sinx" splits into "sin" + "x".
  var WORDS = Object.keys(FUNCS)
    .concat(Object.keys(ALIASES), Object.keys(CONSTS), ["x"])
    .sort(function (a, b) { return b.length - a.length; });

  // ── Tokenizer ─────────────────────────────────────────────────────
  var SUPERSCRIPTS = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4",
    "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };

  function normalise(src) {
    return String(src)
      .toLowerCase()
      .replace(/\*\*/g, "^")
      .replace(/[×·∙]/g, "*")
      .replace(/÷/g, "/")
      .replace(/[−–—]/g, "-")
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, function (s) {
        return "^(" + s.replace(/./g, function (c) { return SUPERSCRIPTS[c]; }) + ")";
      });
  }

  function tokenize(src) {
    var s = normalise(src);
    var tokens = [];
    var i = 0;
    while (i < s.length) {
      var c = s[i];
      if (/\s/.test(c)) { i++; continue; }

      var num = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/.exec(s.slice(i));
      if (num) {
        tokens.push({ type: "num", value: parseFloat(num[0]), pos: i });
        i += num[0].length;
        continue;
      }

      if ("+-*/^()°".indexOf(c) !== -1) {
        tokens.push({ type: "op", value: c, pos: i });
        i++;
        continue;
      }

      if (/[a-zθπ]/.test(c)) {
        var match = null;
        for (var w = 0; w < WORDS.length; w++) {
          if (s.substr(i, WORDS[w].length) === WORDS[w]) { match = WORDS[w]; break; }
        }
        if (!match) {
          var word = /^[a-z]+/.exec(s.slice(i));
          throw new TrigError('Unknown name "' + (word ? word[0] : c) + '"', i);
        }
        var name = ALIASES[match] || match;
        var type = FUNCS[name] ? "func" : name === "x" ? "var" : "const";
        tokens.push({ type: type, value: name, pos: i });
        i += match.length;
        continue;
      }

      throw new TrigError('Unexpected character "' + c + '"', i);
    }
    tokens.push({ type: "end", pos: s.length });
    return tokens;
  }

  // ── Parser → tree of closures ─────────────────────────────────────
  // expr    := term (('+'|'-') term)*
  // term    := unary (('*'|'/') unary | <implicit> unary)*
  // unary   := ('+'|'-') unary | power
  // power   := postfix ('^' unary)?            (right‑associative)
  // postfix := primary '°'*
  // primary := num | const | x | '(' expr ')' | func
  // func    := name ('^' exponent)? ( '(' expr ')' | implicitArg )
  function parse(tokens) {
    var p = 0;
    function peek() { return tokens[p]; }
    function next() { return tokens[p++]; }
    function isOp(t, v) { return t.type === "op" && t.value === v; }
    function expect(v) {
      var t = next();
      if (!isOp(t, v)) throw new TrigError('Expected "' + v + '"', t.pos);
    }
    function startsPrimary(t) {
      return t.type === "num" || t.type === "var" || t.type === "const" ||
        t.type === "func" || isOp(t, "(");
    }

    function expr() {
      var left = term();
      for (;;) {
        var t = peek();
        if (isOp(t, "+")) { next(); left = add(left, term()); }
        else if (isOp(t, "-")) { next(); left = sub(left, term()); }
        else return left;
      }
    }

    function term() {
      var left = unary();
      for (;;) {
        var t = peek();
        if (isOp(t, "*")) { next(); left = mul(left, unary()); }
        else if (isOp(t, "/")) { next(); left = div(left, unary()); }
        else if (startsPrimary(t)) { left = mul(left, power()); } // implicit
        else return left;
      }
    }

    function unary() {
      var t = peek();
      if (isOp(t, "-")) { next(); return neg(unary()); }
      if (isOp(t, "+")) { next(); return unary(); }
      return power();
    }

    function power() {
      var base = postfix();
      if (isOp(peek(), "^")) { next(); return pow(base, unary()); }
      return base;
    }

    function postfix() {
      var node = primary();
      while (isOp(peek(), "°")) { next(); node = mul(node, constant(Math.PI / 180)); }
      return node;
    }

    function primary() {
      var t = next();
      switch (t.type) {
        case "num": return constant(t.value);
        case "const": return constant(CONSTS[t.value]);
        case "var": return variable;
        case "func": return func(t);
        case "op":
          if (t.value === "(") { var e = expr(); expect(")"); return e; }
          break;
        case "end":
          throw new TrigError("Expression ended unexpectedly", t.pos);
      }
      throw new TrigError('Unexpected "' + t.value + '"', t.pos);
    }

    function func(t) {
      var name = t.value;
      var exponent = null;

      // sin^2(x)  /  sin^-1(x)
      if (isOp(peek(), "^")) {
        next();
        if (isOp(peek(), "(")) {
          next(); exponent = expr(); expect(")");
        } else {
          exponent = unaryNumber();
        }
        if (exponent(0) === -1 && exponent(1) === -1 && INVERSE[name]) {
          name = INVERSE[name];
          exponent = null;
        }
      }

      var arg;
      if (isOp(peek(), "(")) {
        next(); arg = expr(); expect(")");
      } else if (startsPrimary(peek())) {
        // sin x, sin 2x, sin²x  — glue factors until an operator or another function
        arg = power();
        while (startsPrimary(peek()) && peek().type !== "func") arg = mul(arg, power());
      } else {
        throw new TrigError('"' + t.value + '" needs an argument, e.g. ' + t.value + "(x)", peek().pos);
      }

      var call = apply(FUNCS[name], arg);
      return exponent ? pow(call, exponent) : call;
    }

    function unaryNumber() {
      var sign = 1;
      while (isOp(peek(), "-") || isOp(peek(), "+")) { if (next().value === "-") sign = -sign; }
      var t = next();
      if (t.type !== "num") throw new TrigError("Expected a power after \"^\"", t.pos);
      return constant(sign * t.value);
    }

    var tree = expr();
    var rest = peek();
    if (rest.type !== "end") throw new TrigError('Unexpected "' + rest.value + '"', rest.pos);
    return tree;
  }

  // ── Node builders ────────────────────────────────────────────────
  function constant(v) { var f = function () { return v; }; f.isConst = true; return f; }
  function variable(x) { return x; }
  function add(a, b) { return function (x) { return a(x) + b(x); }; }
  function sub(a, b) { return function (x) { return a(x) - b(x); }; }
  function mul(a, b) { return function (x) { return a(x) * b(x); }; }
  function div(a, b) { return function (x) { return a(x) / b(x); }; }
  function neg(a) { return function (x) { return -a(x); }; }
  function pow(a, b) { return function (x) { return Math.pow(a(x), b(x)); }; }
  function apply(fn, a) { return function (x) { return fn(a(x)); }; }

  // ── Public API ───────────────────────────────────────────────────
  function compile(src) {
    if (!String(src).trim()) throw new TrigError("Empty expression", 0);
    return parse(tokenize(src));
  }

  global.Trig = {
    compile: compile,
    evaluate: function (src, x) { return compile(src)(x); },
    TrigError: TrigError,
  };
})(this);
