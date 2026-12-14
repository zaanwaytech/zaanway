import NextAuth, { type AuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import crypto from "crypto";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Business } from "@/models/Business";

const credentialsProviderFn = (CredentialsProvider as any)?.default || CredentialsProvider;
const googleProviderFn = (GoogleProvider as any)?.default || GoogleProvider;

/**
 * Hash password securely using PBKDF2 with salt.
 */
function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
}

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

      const email = credentials.email.toLowerCase().trim();
      const password = credentials.password;

      try {
        await connectDB();

        // 1. Check if user exists in database
        let user = await User.findOne({ email });

        if (!user) {
          // If dedicated test account jilu@gmail.com / jilu123
          const isJilu = email === "jilu@gmail.com" && password === "jilu123";
          if (isJilu || password.length >= 6) {
            const salt = crypto.randomBytes(16).toString("hex");
            const passwordHash = `${salt}:${hashPassword(password, salt)}`;
            const userName = email.split("@")[0] || "Client";
            const capitalized = userName.charAt(0).toUpperCase() + userName.slice(1);

            // Auto-provision tenant Business for new user
            const newBusiness = await Business.create({
              name: `${capitalized}'s Business`,
              category: "clinic",
              status: "active",
              plan: "Starter (₹899)",
              maxFreeMessages: 2500,
              messagesSentCount: 0
            });

            user = await User.create({
              name: capitalized,
              email,
              passwordHash,
              role: "client",
              businessId: newBusiness._id
            });

            newBusiness.ownerId = user._id;
            await newBusiness.save();

            return {
              id: user._id.toString(),
              name: user.name,
              email: user.email,
              role: user.role,
              businessId: newBusiness._id.toString()
            };
          }
          return null;
        }

        // 2. Verify stored password (reject OAuth-only accounts that have no passwordHash)
        if (!user.passwordHash || !user.passwordHash.includes(":")) {
          return null;
        }
        const [storedSalt, storedHash] = user.passwordHash.split(":");
        if (storedSalt && storedHash) {
          const computedHash = hashPassword(password, storedSalt);
          const computedBuf = Buffer.from(computedHash, "hex");
          const storedBuf = Buffer.from(storedHash, "hex");
          if (computedBuf.length === storedBuf.length && crypto.timingSafeEqual(computedBuf, storedBuf)) {
            return {
              id: user._id.toString(),
              name: user.name,
              email: user.email,
              role: user.role,
              businessId: user.businessId?.toString()
            };
          }
        }

        return null;
      } catch (err) {
        console.error("NextAuth authorize DB error:", err);
        return null;
      }
    }
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    googleProviderFn({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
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
    async jwt({ token, user, account }) {
      if (account?.provider === "google" && user?.email) {
        try {
          await connectDB();
          const email = user.email.toLowerCase().trim();
          let dbUser = await User.findOne({ email });
          if (!dbUser) {
            dbUser = await User.create({
              name: user.name || email.split("@")[0] || "Client",
              email,
              passwordHash: "",
              role: "client",
            });
          }
          if (!dbUser.businessId) {
            const ownedBiz = await Business.findOne({ ownerId: dbUser._id }).select("_id").lean();
            if (ownedBiz) {
              dbUser.businessId = (ownedBiz as { _id: any })._id;
              await dbUser.save();
            }
          }
          token.id = dbUser._id.toString();
          token.role = dbUser.role || "client";
          token.businessId = dbUser.businessId?.toString();
        } catch (err) {
          console.error("Google JWT user sync error:", err);
        }
      } else if (user) {
        token.id = user.id;
        token.role = (user as any).role || "client";
        token.businessId = (user as any).businessId;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
        (session.user as any).businessId = token.businessId;
      }
      return session;
    }
  },
  secret: process.env.NEXTAUTH_SECRET || "fixvil_secret_key_987654321_nextauth",
};

const nextAuthFn: any = (NextAuth as any)?.default || NextAuth;
const nextAuthHandler = nextAuthFn(authOptions);

async function handler(req: any, context: any) {
  try {
    const resolvedParams = context?.params ? await context.params : undefined;
    return await nextAuthHandler(req, { ...context, params: resolvedParams });
  } catch (error) {
    console.error("NextAuth route handler caught error:", error);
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
