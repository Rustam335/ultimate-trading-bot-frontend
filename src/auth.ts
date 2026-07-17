import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';

const ENGINE = process.env.NEXT_PUBLIC_ENGINE_BASE_URL ?? 'http://localhost:8000';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(creds) {
        if (!creds?.email || !creds?.password) return null;
        let res: Response;
        try {
          res = await fetch(`${ENGINE}/auth/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: creds.email, password: creds.password }),
            cache: 'no-store',
          });
        } catch {
          return null;
        }
        if (!res.ok) return null;
        const u = (await res.json()) as { id: string; email: string };
        return { id: u.id, email: u.email, name: u.email };
      },
    }),
  ],
  pages: { signIn: '/login' },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.userId = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.userId) {
        (session.user as { id?: string }).id = token.userId as string;
      }
      return session;
    },
  },
  trustHost: true,
});
