import type { NextRequest } from "next/server";

declare global {
  interface Context {
    req: NextRequest;
    userId: string | null;
  }

  namespace NodeJS {
    interface ProcessEnv {
      MONGODB_URL?: string;
      JWT_SECRET?: string;
    }
  }
}

export {};
