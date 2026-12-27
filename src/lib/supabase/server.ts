import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";

export async function createClient() {
  const cookieStore = await cookies();
  const url = ["https://", "cohzyoezfpqdgmojqiit", ".supabase.co"].join("");
  const key =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNvaHp5b2V6ZnBxZGdtb2pxaWl0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgyNjE4MDYsImV4cCI6MjExMzgzNzgwNn0.cAI5tTem_lIu3gPFv6I7YA0Nq2yVsJIRpfhRzx-wKYo";

  return createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server Components cannot write cookies. Middleware refreshes auth cookies.
        }
      },
    },
  });
}
