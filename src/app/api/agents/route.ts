import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const agentSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().max(180).optional().default(""),
  businessBrief: z.string().trim().min(20).max(8000),
  greeting: z.string().trim().min(2).max(250),
  isPublished: z.boolean().default(true),
});

function getAdminSupabase() {
  const url = ["https://", "cohzyoezfpqdgmojqiit", ".supabase.co"].join("");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) return null;
  return createAdminClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function getOrCreateWorkspaceId(user: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}) {
  const admin = getAdminSupabase();
  if (!admin) return { workspaceId: null, error: "SUPABASE_SERVICE_ROLE_KEY missing in Cloudflare" };

  const { data: existing } = await admin
    .from("workspaces")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (existing?.id) {
    return { workspaceId: existing.id as string, error: null };
  }

  const rawName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : user.email?.split("@")[0] || "My";

  const slug = `ws-${user.id.replace(/-/g, "").slice(0, 16)}`;

  const { data: created, error: insertError } = await admin
    .from("workspaces")
    .insert({
      owner_id: user.id,
      name: `${rawName}'s Workspace`,
      slug,
    })
    .select("id")
    .single();

  if (insertError || !created?.id) {
    return { workspaceId: null, error: insertError?.message || "Failed to create workspace" };
  }

  return { workspaceId: created.id as string, error: null };
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { workspaceId } = await getOrCreateWorkspaceId(user);
  if (!workspaceId) {
    return NextResponse.json({ agents: [] });
  }

  const admin = getAdminSupabase()!;
  const { data: agents, error } = await admin
    .from("agents")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "Could not load agents" }, { status: 500 });
  }

  return NextResponse.json({ agents });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = agentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid agent details" },
      { status: 400 }
    );
  }

  const { workspaceId, error: wsError } = await getOrCreateWorkspaceId(user);
  if (!workspaceId) {
    return NextResponse.json(
      { error: wsError || "Workspace setup failed" },
      { status: 500 }
    );
  }

  const admin = getAdminSupabase()!;
  const { data: agent, error } = await admin
    .from("agents")
    .insert({
      workspace_id: workspaceId,
      name: parsed.data.name,
      description: parsed.data.description || null,
      business_brief: parsed.data.businessBrief,
      greeting: parsed.data.greeting,
      is_published: parsed.data.isPublished,
    })
    .select("id,name,is_published")
    .single();

  if (error || !agent) {
    return NextResponse.json(
      { error: error?.message || "Could not create agent." },
      { status: 500 }
    );
  }

  return NextResponse.json({ agent }, { status: 201 });
}
