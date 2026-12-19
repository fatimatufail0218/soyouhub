import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
      }
      return session;
    },
    authorized({ auth, request }) {
  const path = request.nextUrl.pathname;
  const role = (auth?.user as any)?.role;
  const loggedIn = !!auth?.user;

  const isProtected =
    path.startsWith("/admin") || path.startsWith("/client") || path.startsWith("/host");
  if (!isProtected) return true;
  if (!loggedIn) return false;

  const home = role === "CLIENT" ? "/client" : role === "HOST" ? "/host" : "/admin";

  if (path.startsWith("/admin") && !["SUPER_ADMIN", "STAFF"].includes(role)) {
    return Response.redirect(new URL(home, request.nextUrl));
  }
  if (path.startsWith("/client") && role !== "CLIENT") {
    return Response.redirect(new URL(home, request.nextUrl));
  }
  if (path.startsWith("/host") && role !== "HOST") {
    return Response.redirect(new URL(home, request.nextUrl));
  }
  return true;
},
  },
} satisfies NextAuthConfig;