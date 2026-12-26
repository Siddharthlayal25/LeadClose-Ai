import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";

export function createClient() {
  const url = ["https://", "cohzyoezfpqdgmojqiit", ".supabase.co"].join("");
  const key =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNvaHp5b2V6ZnBxZGdtb2pxaWl0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgyNjE4MDYsImV4cCI6MjExMzgzNzgwNn0.cAI5tTem_lIu3gPFv6I7YA0Nq2yVsJIRpfhRzx-wKYo";
  return createBrowserClient<Database>(url, key);
}
