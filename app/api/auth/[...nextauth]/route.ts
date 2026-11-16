import NextAuth, { type AuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";

const credentialsProviderFn = (CredentialsProvider as any)?.default || CredentialsProvider;
const googleProviderFn = (GoogleProvider as any)?.default || GoogleProvider;

const providers: any[] = [
  credentialsProviderFn({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email", placeholder: "jilu@gmail.com" },
      password: { label: "Password", type: "password" }
    },
    async authorize(credentials: any) {
      if (!credentials?.email || !credentials?.password) {
        return null;
      }

      // Dedicated credentials: jilu@gmail.com / jilu123
      if (
        credentials.email.toLowerCase() === "jilu@gmail.com" &&
        credentials.password === "jilu123"
      ) {
        return {
          id: "user_jilu_101",
          name: "Jilu",
          email: "jilu@gmail.com",
          role: "client"
        };
      }

      // Support general client logins with valid password
      if (credentials.password.length >= 6) {
        const userName = credentials.email.split("@")[0] || "Client";
        return {
          id: `user_${Date.now()}`,
          name: userName.charAt(0).toUpperCase() + userName.slice(1),
          email: credentials.email.toLowerCase(),
          role: "client"
        };
      }

      return null;
    }
  }),
];

// Only enable GoogleProvider when credentials are provided to prevent NextAuth initialization failure
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    googleProviderFn({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

export const authOptions: AuthOptions = {
  providers,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role || "client";
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
      }
      return session;
    }
  },
  secret: process.env.NEXTAUTH_SECRET || "fixvil_secret_key_987654321_nextauth",
};

const nextAuthFn: any = (NextAuth as any)?.default || NextAuth;
const nextAuthHandler = nextAuthFn(authOptions);

// Next.js 15+ & 16 pass `params` as a Promise to dynamic route handlers
async function handler(req: any, context: any) {
  try {
    const resolvedParams = context?.params ? await context.params : undefined;
    return await nextAuthHandler(req, { ...context, params: resolvedParams });
  } catch (error) {
    console.error("NextAuth route handler caught error:", error);
    // Return valid JSON instead of allowing an unhandled HTML 500 error page to break the NextAuth client
    if (req?.method === "GET") {
      return new Response(JSON.stringify(null), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }
    return new Response(JSON.stringify({ error: "Authentication error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}

export { handler as GET, handler as POST };
