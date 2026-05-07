export class Scope {
  private variables: Map<string, any>;
  private parent: Scope | null;

  constructor(parent?: Scope) {
    this.variables = new Map();
    this.parent = parent || null;
  }

  define(name: string, value: any): void {
    this.variables.set(name, value);
  }

  has(name: string): boolean {
    return this.variables.has(name) || (this.parent?.has(name) ?? false);
  }

  get(name: string): any {
    if (this.variables.has(name)) return this.variables.get(name);
    if (this.parent) return this.parent.get(name);
    if (name in globalThis) return (globalThis as any)[name];
    throw new ReferenceError(`${name} is not defined`);
  }

  set(name: string, value: any): void {
    if (this.variables.has(name)) {
      this.variables.set(name, value);
      return;
    }
    if (this.parent) {
      this.parent.set(name, value);
      return;
    }
    throw new ReferenceError(`${name} is not defined`);
  }

  getAllVariables(): Map<string, any> {
    const result = new Map<string, any>();
    if (this.parent) {
      for (const [k, v] of this.parent.getAllVariables()) {
        result.set(k, v);
      }
    }
    for (const [k, v] of this.variables) {
      result.set(k, v);
    }
    return result;
  }
}
