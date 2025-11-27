import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import AppleProvider from "next-auth/providers/apple";

const handler = NextAuth({
  // 👇 Social login providers
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),

    AppleProvider({
      clientId: process.env.APPLE_CLIENT_ID!,
      clientSecret: process.env.APPLE_CLIENT_SECRET!,
    }),
  ],

  // 👇 we don’t use a database here, only JWT
  session: {
    strategy: "jwt",
  },

  secret: process.env.NEXTAUTH_SECRET,

  callbacks: {
  async jwt({ token, account, profile }) {
    // first time user signs in with Google/Apple
    if (account && profile) {
      // we keep extra info only on the token (TS is fine with this)
      (token as any).provider = account.provider;
      token.email = (profile as any).email ?? token.email;
      token.name = (profile as any).name ?? token.name;
    }
    return token;
  },

  async session({ session, token }) {
    // just sync email + name to session.user
    if (session.user) {
      session.user.email = token.email as string | undefined;
      session.user.name = token.name as string | undefined;
      // if you REALLY want provider later: (session.user as any).provider = (token as any).provider;
    }
    return session;
   },
  },
});

export { handler as GET, handler as POST };
