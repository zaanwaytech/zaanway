import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "jilu@gmail.com" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // Dedicated credentials requested: jilu@gmail.com / jilu123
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

        // Support admin / general client logins
        if (
          credentials.password.length >= 6
        ) {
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
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],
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
});

export { handler as GET, handler as POST };
