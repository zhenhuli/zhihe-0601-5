(function (global) {
  'use strict';

  const TokenType = {
    IDENT: 'IDENT',
    NUMBER: 'NUMBER',
    STRING: 'STRING',
    PIPE: 'PIPE',
    OP: 'OP',
    EOF: 'EOF'
  };

  class Token {
    constructor(type, value, position) {
      this.type = type;
      this.value = value;
      this.position = position;
    }
  }

  class Lexer {
    constructor(input) {
      this.input = input;
      this.pos = 0;
      this.currentChar = input[0] || null;
    }

    advance() {
      this.pos++;
      this.currentChar = this.pos < this.input.length ? this.input[this.pos] : null;
    }

    skipWhitespace() {
      while (this.currentChar !== null && /\s/.test(this.currentChar)) {
        this.advance();
      }
    }

    readNumber() {
      const startPos = this.pos;
      let numStr = '';

      while (this.currentChar !== null && /[0-9]/.test(this.currentChar)) {
        numStr += this.currentChar;
        this.advance();
      }

      if (this.currentChar === '.') {
        numStr += '.';
        this.advance();
        while (this.currentChar !== null && /[0-9]/.test(this.currentChar)) {
          numStr += this.currentChar;
          this.advance();
        }
      }

      return new Token(TokenType.NUMBER, parseFloat(numStr), startPos);
    }

    readString() {
      const startPos = this.pos;
      const quoteChar = this.currentChar;
      this.advance();

      let str = '';
      while (this.currentChar !== null && this.currentChar !== quoteChar) {
        if (this.currentChar === '\\') {
          this.advance();
          if (this.currentChar === 'n') str += '\n';
          else if (this.currentChar === 't') str += '\t';
          else if (this.currentChar === '\\') str += '\\';
          else if (this.currentChar === '"') str += '"';
          else if (this.currentChar === "'") str += "'";
          else str += this.currentChar;
        } else {
          str += this.currentChar;
        }
        this.advance();
      }

      if (this.currentChar === null) {
        throw new ParseError('Unterminated string literal', startPos);
      }

      this.advance();
      return new Token(TokenType.STRING, str, startPos);
    }

    readIdent() {
      const startPos = this.pos;
      let ident = '';

      while (this.currentChar !== null && /[a-zA-Z0-9_.-]/.test(this.currentChar)) {
        ident += this.currentChar;
        this.advance();
      }

      return new Token(TokenType.IDENT, ident, startPos);
    }

    nextToken() {
      while (this.currentChar !== null) {
        if (/\s/.test(this.currentChar)) {
          this.skipWhitespace();
          continue;
        }

        if (this.currentChar === '|') {
          const token = new Token(TokenType.PIPE, '|', this.pos);
          this.advance();
          return token;
        }

        if (['+', '-', '*', '/'].includes(this.currentChar)) {
          const token = new Token(TokenType.OP, this.currentChar, this.pos);
          this.advance();
          return token;
        }

        if (/[0-9]/.test(this.currentChar)) {
          return this.readNumber();
        }

        if (this.currentChar === '"' || this.currentChar === "'") {
          return this.readString();
        }

        if (/[a-zA-Z_.-]/.test(this.currentChar)) {
          return this.readIdent();
        }

        throw new ParseError(`Unexpected character '${this.currentChar}'`, this.pos);
      }

      return new Token(TokenType.EOF, null, this.pos);
    }

    tokenize() {
      const tokens = [];
      let token;
      while ((token = this.nextToken()).type !== TokenType.EOF) {
        tokens.push(token);
      }
      tokens.push(token);
      return tokens;
    }
  }

  class ParseError extends Error {
    constructor(message, position) {
      super(`${message} at position ${position}`);
      this.name = 'ParseError';
      this.position = position;
    }
  }

  class Parser {
    constructor(tokens) {
      this.tokens = tokens;
      this.pos = 0;
    }

    currentToken() {
      return this.tokens[this.pos];
    }

    peekToken(offset = 1) {
      return this.tokens[this.pos + offset] || null;
    }

    eat(type, value = null) {
      const token = this.currentToken();
      if (token.type !== type) {
        throw new ParseError(
          `Expected ${type} but got ${token.type}`,
          token.position
        );
      }
      if (value !== null && token.value !== value) {
        throw new ParseError(
          `Expected '${value}' but got '${token.value}'`,
          token.position
        );
      }
      this.pos++;
      return token;
    }

    parsePipeline() {
      const commands = [];
      commands.push(this.parseCommand());

      while (this.currentToken().type === TokenType.PIPE) {
        this.eat(TokenType.PIPE);
        commands.push(this.parseCommand());
      }

      this.eat(TokenType.EOF);

      return {
        type: 'Pipeline',
        commands: commands
      };
    }

    parseCommand() {
      const startPos = this.pos;
      const nameToken = this.currentToken();

      if (nameToken.type === TokenType.IDENT ||
          nameToken.type === TokenType.NUMBER ||
          nameToken.type === TokenType.STRING) {
        this.pos++;
      } else {
        throw new ParseError(
          `Expected command name but got ${nameToken.type}`,
          nameToken.position
        );
      }

      const args = this.parseArgs();

      return {
        type: 'Command',
        name: nameToken.value,
        args: args,
        position: startPos
      };
    }

    parseArgs() {
      const args = [];

      while (this.currentToken().type !== TokenType.EOF &&
             this.currentToken().type !== TokenType.PIPE) {
        const token = this.currentToken();

        if (token.type === TokenType.IDENT ||
            token.type === TokenType.NUMBER ||
            token.type === TokenType.STRING ||
            token.type === TokenType.OP) {
          args.push({
            type: token.type,
            value: token.value
          });
          this.pos++;
        } else {
          break;
        }
      }

      return args;
    }
  }

  class ExpressionParser {
    constructor(tokens) {
      this.tokens = tokens;
      this.pos = 0;
    }

    currentToken() {
      return this.tokens[this.pos];
    }

    parse() {
      return this.parseExpression();
    }

    parseExpression() {
      let left = this.parseTerm();

      while (this.currentToken() &&
             (this.currentToken().value === '+' || this.currentToken().value === '-')) {
        const op = this.currentToken().value;
        this.pos++;
        const right = this.parseTerm();
        left = {
          type: 'BinaryExpr',
          op: op,
          left: left,
          right: right
        };
      }

      return left;
    }

    parseTerm() {
      let left = this.parseFactor();

      while (this.currentToken() &&
             (this.currentToken().value === '*' || this.currentToken().value === '/')) {
        const op = this.currentToken().value;
        this.pos++;
        const right = this.parseFactor();
        left = {
          type: 'BinaryExpr',
          op: op,
          left: left,
          right: right
        };
      }

      return left;
    }

    parseFactor() {
      const token = this.currentToken();
      if (!token) {
        throw new Error('Unexpected end of expression');
      }

      if (token.value === '-') {
        this.pos++;
        const expr = this.parseFactor();
        return {
          type: 'UnaryExpr',
          op: '-',
          expr: expr
        };
      }

      if (token.type === TokenType.NUMBER) {
        this.pos++;
        return {
          type: 'NumberLiteral',
          value: token.value
        };
      }

      throw new Error(`Unexpected token in expression: ${token.value}`);
    }

    evaluate(ast) {
      if (!ast) return 0;

      switch (ast.type) {
        case 'NumberLiteral':
          return ast.value;
        case 'UnaryExpr':
          if (ast.op === '-') {
            return -this.evaluate(ast.expr);
          }
          break;
        case 'BinaryExpr': {
          const left = this.evaluate(ast.left);
          const right = this.evaluate(ast.right);
          switch (ast.op) {
            case '+': return left + right;
            case '-': return left - right;
            case '*': return left * right;
            case '/':
              if (right === 0) throw new Error('Division by zero');
              return left / right;
          }
          break;
        }
      }

      throw new Error(`Unknown AST node type: ${ast.type}`);
    }
  }

  function parse(input) {
    if (!input || input.trim() === '') {
      return null;
    }

    const lexer = new Lexer(input);
    const tokens = lexer.tokenize();
    const parser = new Parser(tokens);

    return parser.parsePipeline();
  }

  function evaluateExpression(argTokens) {
    const exprParser = new ExpressionParser(argTokens);
    const ast = exprParser.parse();
    return exprParser.evaluate(ast);
  }

  global.ParserModule = {
    TokenType,
    Token,
    Lexer,
    Parser,
    ParseError,
    ExpressionParser,
    parse,
    evaluateExpression
  };
})(window);
