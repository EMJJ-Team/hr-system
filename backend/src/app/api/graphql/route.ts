import { typeDefs } from "@/schemas";
import { resolvers } from "@/resolvers";
import { NextRequest, NextResponse } from "next/server";
import { connectDataBase } from "@/database";
import { ApolloServer } from "@apollo/server";
import { startServerAndCreateNextHandler } from "@as-integrations/next";
import { getUserIdFromRequest } from "@/lib/auth";

connectDataBase();

const server = new ApolloServer<Context>({
  resolvers,
  typeDefs,
  introspection: true,
});

const handler = startServerAndCreateNextHandler<NextRequest, Context>(server, {
  context: async (req) => ({
    req,
    userId: getUserIdFromRequest(req),
  }),
});

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: corsHeaders,
  });
}

async function withCors(request: NextRequest) {
  const response = await handler(request);
  Object.entries(corsHeaders).forEach(([k, v]) => response.headers.set(k, v));
  return response;
}

export async function GET(request: NextRequest) {
  return withCors(request);
}

export async function POST(request: NextRequest) {
  return withCors(request);
}
