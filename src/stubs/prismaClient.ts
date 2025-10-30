// Minimal stub for @prisma/client to allow builds without Prisma
// This avoids importing the real package when prisma is removed.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
// Generic no-op model with common Prisma methods
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const createNoopModel = () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async findMany(_args?: any): Promise<any[]> { return []; },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async findUnique(_args?: any): Promise<any | null> { return null; },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async findFirst(_args?: any): Promise<any | null> { return null; },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async create(_args?: any): Promise<any> { return {}; },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async update(_args?: any): Promise<any> { return {}; },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async delete(_args?: any): Promise<any> { return {}; },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async upsert(_args?: any): Promise<any> { return {}; },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async count(_args?: any): Promise<number> { return 0; },
});

export class PrismaClient {
  // Allow any property access like prisma.announcement, prisma.user, etc.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  constructor(..._args: any[]) {
    // Return a Proxy so any accessed model name returns a noop model
    return new Proxy(this, {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      get(target: any, prop: string) {
        if (prop in target) return target[prop];
        // Provide commonly used Prisma hooks too
        if (prop === '$connect') return async () => {};
        if (prop === '$disconnect') return async () => {};
        if (prop === '$on') return async () => {};
        // Any other model name returns a model with noop methods
        target[prop] = createNoopModel();
        return target[prop];
      },
    });
  }
}

// Default export compatibility
export default { PrismaClient };


