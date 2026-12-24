
import {
  createServerClient,
  type CookieOptions,
} from "@supabase/ssr";

import {
  NextResponse,
  type NextRequest,
} from "next/server";

import type { Database } from "@/types/database";

const INACTIVITY_SECONDS = 60 * 60 * 24 * 14;

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return response;

  const supabase = createServerClient<Database>(
    url,
    key,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),

        // FIX: Explicit CookieOptions type added.
        setAll(
          cookiesToSet: {
            name: string;
            value: string;
            options: CookieOptions;
          }[]
        ) {
          cookiesToSet.forEach(
            ({ name, value }) => {
              request.cookies.set(name, value);
            }
          );

          response = NextResponse.next({ request });

          cookiesToSet.forEach(
            ({ name, value, options }) => {
              response.cookies.set(name, value, options);
            }
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  const isDashboard = pathname.startsWith("/dashboard");

  const isAuthenticatedApi =
    pathname.startsWith("/api/agents") ||
    pathname === "/api/feedback";

  const isAuthPage = [
    "/login",
    "/signup",
  ].includes(pathname);

  const isHome = pathname === "/";

  const activity =
    request.cookies.get("lc_last_active")?.value;

  if (
    (isDashboard || isAuthenticatedApi) &&
    (!user || !activity)
  ) {
    if (isAuthenticatedApi) {
      const denied = NextResponse.json(
        {
          error:
            "Your session has expired. Please log in again.",
        },
        { status: 401 }
      );

      denied.cookies.set("lc_last_active", "", {
        path: "/",
        maxAge: 0,
      });

      return denied;
    }

    const destination = new URL("/login", request.url);

    destination.searchParams.set(
      "reason",
      activity ? "signed-out" : "expired"
    );

    const redirectResponse =
      NextResponse.redirect(destination);

    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });

    redirectResponse.cookies.set("lc_last_active", "", {
      path: "/",
      maxAge: 0,
    });

    return redirectResponse;
  }

  if (isHome && user && activity) {
    return NextResponse.redirect(
      new URL("/dashboard", request.url)
    );
  }

  if (isHome && user && !activity) {
    return NextResponse.redirect(
      new URL("/login?reason=expired", request.url)
    );
  }

  if ((isDashboard || isAuthenticatedApi) && user) {
    response.cookies.set(
      "lc_last_active",
      Date.now().toString(),
      {
        httpOnly: true,
        secure: request.nextUrl.protocol === "https:",
        sameSite: "lax",
        path: "/",
        maxAge: INACTIVITY_SECONDS,
      }
    );
  }

  if (isAuthPage && user && activity) {
    return NextResponse.redirect(
      new URL("/dashboard", request.url)
    );
  }

  return response;
}

export const config = {
  matcher: [
    "/",
    "/dashboard/:path*",
    "/api/agents/:path*",
    "/api/feedback",
    "/login",
    "/signup",
  ],
};
