import { parse } from 'acorn';
import { Scope } from './Scope';

class ReturnValue extends Error {
  constructor(public value: any) {
    super('Return');
  }
}

class BreakSignal extends Error {
  constructor() {
    super('Break');
  }
}

class ContinueSignal extends Error {
  constructor() {
    super('Continue');
  }
}

export interface InterpreterCallbacks {
  onStep: (line: number, scope: Scope) => void;
  onLog: (type: 'info' | 'error' | 'success' | 'warning', message: string) => void;
  onError: (error: string) => void;
}

export class Interpreter {
  private globalScope: Scope;
  private currentScope: Scope;
  private callbacks: InterpreterCallbacks;
  private paused: boolean = false;
  private resumeResolve: (() => void) | null = null;
  private stopped: boolean = false;
  private stepDelay: number = 0;
  private stepCount: number = 0;
  private maxSteps: number = 10000;
  stepMode: boolean = false;

  constructor(callbacks: InterpreterCallbacks) {
    this.callbacks = callbacks;
    this.globalScope = new Scope();
    this.currentScope = this.globalScope;
    this.setupGlobals();
  }

  private setupGlobals() {
    this.globalScope.define('console', {
      log: (...args: any[]) => {
        const msg = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
        this.callbacks.onLog('info', msg);
      }
    });
    this.globalScope.define('Math', Math);
    this.globalScope.define('Array', Array);
    this.globalScope.define('Map', Map);
    this.globalScope.define('Set', Set);
    this.globalScope.define('Object', Object);
    this.globalScope.define('JSON', JSON);
    this.globalScope.define('parseInt', parseInt);
    this.globalScope.define('parseFloat', parseFloat);
    this.globalScope.define('isNaN', isNaN);
    this.globalScope.define('isFinite', isFinite);
    this.globalScope.define('undefined', undefined);
    this.globalScope.define('NaN', NaN);
    this.globalScope.define('Infinity', Infinity);
  }

  parse(code: string): any {
    return parse(code, {
      ecmaVersion: 'latest',
      sourceType: 'script',
      locations: true
    });
  }

  async run(ast: any): Promise<any> {
    this.stopped = false;
    this.paused = false;
    this.stepCount = 0;
    try {
      return await this.evaluate(ast);
    } catch (e) {
      if (e instanceof ReturnValue) {
        return e.value;
      }
      if (e instanceof Error && e.message === 'Execution stopped') {
        return undefined;
      }
      throw e;
    }
  }

  stop(): void {
    this.stopped = true;
    this.resume();
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
    if (this.resumeResolve) {
      this.resumeResolve();
      this.resumeResolve = null;
    }
  }

  setStepDelay(ms: number): void {
    this.stepDelay = ms;
  }

  private async checkStep(line?: number): Promise<void> {
    this.stepCount++;
    if (this.stepCount > this.maxSteps) {
      throw new Error('执行步数超过上限（可能是无限循环）');
    }

    if (this.stopped) {
      throw new Error('Execution stopped');
    }

    if (this.paused) {
      await new Promise<void>(resolve => {
        this.resumeResolve = resolve;
      });
      if (this.stopped) {
        throw new Error('Execution stopped');
      }
    }

    if (line !== undefined) {
      this.callbacks.onStep(line, this.currentScope);
    }

    if (this.stepDelay > 0 && !this.paused) {
      await new Promise(resolve => setTimeout(resolve, this.stepDelay));
    }

    // 单步模式下，执行完当前语句后自动暂停，等待下一次 step
    if (this.stepMode) {
      this.paused = true;
    }
  }

  private async evaluate(node: any): Promise<any> {
    if (!node) return undefined;

    const isStatement = [
      'ExpressionStatement', 'VariableDeclaration', 'FunctionDeclaration',
      'ReturnStatement', 'IfStatement', 'ForStatement', 'WhileStatement',
      'BlockStatement', 'EmptyStatement', 'BreakStatement', 'ContinueStatement'
    ].includes(node.type);

    if (isStatement && node.loc?.start?.line !== undefined) {
      await this.checkStep(node.loc.start.line - 1);
    }

    switch (node.type) {
      case 'Program':
        return this.evalProgram(node);
      case 'BlockStatement':
        return this.evalBlock(node);
      case 'ExpressionStatement':
        return this.evaluate(node.expression);
      case 'VariableDeclaration':
        return this.evalVariableDeclaration(node);
      case 'FunctionDeclaration':
        return this.evalFunctionDeclaration(node);
      case 'ReturnStatement':
        return this.evalReturnStatement(node);
      case 'IfStatement':
        return this.evalIfStatement(node);
      case 'ForStatement':
        return this.evalForStatement(node);
      case 'WhileStatement':
        return this.evalWhileStatement(node);
      case 'Literal':
        return node.value;
      case 'Identifier':
        return this.currentScope.get(node.name);
      case 'BinaryExpression':
        return this.evalBinaryExpression(node);
      case 'UnaryExpression':
        return this.evalUnaryExpression(node);
      case 'UpdateExpression':
        return this.evalUpdateExpression(node);
      case 'AssignmentExpression':
        return this.evalAssignmentExpression(node);
      case 'MemberExpression':
        return this.evalMemberExpression(node);
      case 'CallExpression':
        return this.evalCallExpression(node);
      case 'ArrayExpression':
        return this.evalArrayExpression(node);
      case 'ObjectExpression':
        return this.evalObjectExpression(node);
      case 'NewExpression':
        return this.evalNewExpression(node);
      case 'LogicalExpression':
        return this.evalLogicalExpression(node);
      case 'ThisExpression':
        return this.currentScope.get('this') ?? undefined;
      case 'EmptyStatement':
        return undefined;
      case 'BreakStatement':
        throw new BreakSignal();
      case 'ContinueStatement':
        throw new ContinueSignal();
      default:
        throw new Error(`Unsupported node type: ${node.type}`);
    }
  }

  private async evalProgram(node: any): Promise<any> {
    let result;
    for (const stmt of node.body) {
      result = await this.evaluate(stmt);
    }
    return result;
  }

  private async evalBlock(node: any): Promise<any> {
    let result;
    for (const stmt of node.body) {
      result = await this.evaluate(stmt);
    }
    return result;
  }

  private async evalVariableDeclaration(node: any): Promise<any> {
    for (const decl of node.declarations) {
      if (decl.id.type !== 'Identifier') {
        throw new Error('Destructuring is not supported');
      }
      const value = decl.init ? await this.evaluate(decl.init) : undefined;
      this.currentScope.define(decl.id.name, value);
    }
    return undefined;
  }

  private async evalFunctionDeclaration(node: any): Promise<any> {
    const func = this.createFunction(node.params, node.body);
    if (node.id) {
      this.currentScope.define(node.id.name, func);
    }
    return func;
  }

  private createFunction(params: any[], body: any): Function {
    const interpreter = this;
    const parentScope = this.currentScope;

    return async function (this: any, ...args: any[]) {
      const funcScope = new Scope(parentScope);
      const oldScope = interpreter.currentScope;
      interpreter.currentScope = funcScope;

      funcScope.define('this', this);

      for (let i = 0; i < params.length; i++) {
        const param = params[i];
        if (param.type === 'Identifier') {
          funcScope.define(param.name, args[i]);
        } else if (param.type === 'AssignmentPattern') {
          const name = param.left.name;
          const value = args[i] !== undefined ? args[i] : await interpreter.evaluate(param.right);
          funcScope.define(name, value);
        } else {
          throw new Error('Unsupported parameter type');
        }
      }

      try {
        await interpreter.evaluate(body);
        return undefined;
      } catch (e) {
        if (e instanceof ReturnValue) {
          return e.value;
        }
        throw e;
      } finally {
        interpreter.currentScope = oldScope;
      }
    };
  }

  private async evalReturnStatement(node: any): Promise<any> {
    const value = node.argument ? await this.evaluate(node.argument) : undefined;
    throw new ReturnValue(value);
  }

  private async evalIfStatement(node: any): Promise<any> {
    const test = await this.evaluate(node.test);
    if (test) {
      return await this.evaluate(node.consequent);
    } else if (node.alternate) {
      return await this.evaluate(node.alternate);
    }
    return undefined;
  }

  private async evalForStatement(node: any): Promise<any> {
    if (node.init) {
      if (node.init.type === 'VariableDeclaration') {
        await this.evalVariableDeclaration(node.init);
      } else {
        await this.evaluate(node.init);
      }
    }

    while (true) {
      if (node.test) {
        const test = await this.evaluate(node.test);
        if (!test) break;
      }

      try {
        await this.evaluate(node.body);
      } catch (e) {
        if (e instanceof BreakSignal) break;
        if (e instanceof ContinueSignal) {
          // continue to update
        } else {
          throw e;
        }
      }

      if (node.update) {
        await this.evaluate(node.update);
      }
    }

    return undefined;
  }

  private async evalWhileStatement(node: any): Promise<any> {
    while (true) {
      const test = await this.evaluate(node.test);
      if (!test) break;

      try {
        await this.evaluate(node.body);
      } catch (e) {
        if (e instanceof BreakSignal) break;
        if (e instanceof ContinueSignal) continue;
        throw e;
      }
    }
    return undefined;
  }

  private async evalBinaryExpression(node: any): Promise<any> {
    const left = await this.evaluate(node.left);
    const right = await this.evaluate(node.right);

    switch (node.operator) {
      case '+': return left + right;
      case '-': return left - right;
      case '*': return left * right;
      case '/': return left / right;
      case '%': return left % right;
      case '**': return left ** right;
      case '==': return left == right;
      case '!=': return left != right;
      case '===': return left === right;
      case '!==': return left !== right;
      case '<': return left < right;
      case '>': return left > right;
      case '<=': return left <= right;
      case '>=': return left >= right;
      case '|': return left | right;
      case '&': return left & right;
      case '^': return left ^ right;
      case '<<': return left << right;
      case '>>': return left >> right;
      case '>>>': return left >>> right;
      case 'in': return left in right;
      case 'instanceof': return left instanceof right;
      default:
        throw new Error(`Unknown binary operator: ${node.operator}`);
    }
  }

  private async evalUnaryExpression(node: any): Promise<any> {
    const arg = await this.evaluate(node.argument);

    switch (node.operator) {
      case '+': return +arg;
      case '-': return -arg;
      case '!': return !arg;
      case '~': return ~arg;
      case 'typeof': return typeof arg;
      case 'void': return void arg;
      case 'delete': {
        if (node.argument.type === 'MemberExpression') {
          const obj = await this.evaluate(node.argument.object);
          const prop = node.argument.computed
            ? await this.evaluate(node.argument.property)
            : node.argument.property.name;
          return delete obj[prop];
        }
        throw new Error('Unsupported delete target');
      }
      default:
        throw new Error(`Unknown unary operator: ${node.operator}`);
    }
  }

  private async evalUpdateExpression(node: any): Promise<any> {
    if (node.argument.type === 'Identifier') {
      const name = node.argument.name;
      const value = this.currentScope.get(name);
      const newValue = node.operator === '++' ? value + 1 : value - 1;
      this.currentScope.set(name, newValue);
      return node.prefix ? newValue : value;
    } else if (node.argument.type === 'MemberExpression') {
      const obj = await this.evaluate(node.argument.object);
      const prop = node.argument.computed
        ? await this.evaluate(node.argument.property)
        : node.argument.property.name;
      const value = obj[prop];
      const newValue = node.operator === '++' ? value + 1 : value - 1;
      obj[prop] = newValue;
      return node.prefix ? newValue : value;
    }
    throw new Error('Unsupported update expression');
  }

  private async evalAssignmentExpression(node: any): Promise<any> {
    const value = await this.evaluate(node.right);

    if (node.left.type === 'Identifier') {
      this.currentScope.set(node.left.name, value);
      return value;
    } else if (node.left.type === 'MemberExpression') {
      const obj = await this.evaluate(node.left.object);
      const prop = node.left.computed
        ? await this.evaluate(node.left.property)
        : node.left.property.name;
      obj[prop] = value;
      return value;
    }

    throw new Error('Unsupported assignment target');
  }

  private async evalMemberExpression(node: any): Promise<any> {
    const obj = await this.evaluate(node.object);
    const prop = node.computed
      ? await this.evaluate(node.property)
      : node.property.name;
    return obj[prop];
  }

  private async evalCallExpression(node: any): Promise<any> {
    const func = await this.evaluate(node.callee);
    const args = [];
    for (const arg of node.arguments) {
      args.push(await this.evaluate(arg));
    }

    let thisValue = undefined;
    if (node.callee.type === 'MemberExpression') {
      thisValue = await this.evaluate(node.callee.object);
    }

    return await func.apply(thisValue, args);
  }

  private async evalArrayExpression(node: any): Promise<any> {
    const elements = [];
    for (const elem of node.elements) {
      if (elem === null) {
        elements.push(undefined);
      } else {
        elements.push(await this.evaluate(elem));
      }
    }
    return elements;
  }

  private async evalObjectExpression(node: any): Promise<any> {
    const obj: any = {};
    for (const prop of node.properties) {
      if (prop.type === 'Property') {
        const key = prop.computed
          ? await this.evaluate(prop.key)
          : prop.key.type === 'Identifier' ? prop.key.name
          : prop.key.value;
        const value = await this.evaluate(prop.value);
        obj[key] = value;
      } else if (prop.type === 'SpreadElement') {
        const spread = await this.evaluate(prop.argument);
        Object.assign(obj, spread);
      }
    }
    return obj;
  }

  private async evalNewExpression(node: any): Promise<any> {
    const constructor = await this.evaluate(node.callee);
    const args = [];
    for (const arg of node.arguments) {
      args.push(await this.evaluate(arg));
    }

    // 优先尝试原生 new（适用于 Map、Set、Array 等原生构造函数）
    try {
      return new constructor(...args);
    } catch {
      // 对于自定义 async 构造函数，模拟 new 语义
      const proto = constructor.prototype;
      const obj = proto ? Object.create(proto) : {};
      const result = await constructor.apply(obj, args);
      return result && typeof result === 'object' ? result : obj;
    }
  }

  private async evalLogicalExpression(node: any): Promise<any> {
    const left = await this.evaluate(node.left);

    if (node.operator === '&&') {
      return left ? await this.evaluate(node.right) : left;
    } else if (node.operator === '||') {
      return left ? left : await this.evaluate(node.right);
    } else if (node.operator === '??') {
      return left ?? await this.evaluate(node.right);
    }

    throw new Error(`Unknown logical operator: ${node.operator}`);
  }
}
