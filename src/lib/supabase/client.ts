import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";

export function createClient() {
  const url = ["https://", "cohzyoezfpqdgmojqiit", ".supabase.co"].join("");
  const key = "APNI_POORI_PUBLISHABLE_KEY_YAHAN_PASTE_KAREIN";
  return createBrowserClient<Database>(url, key);
}
