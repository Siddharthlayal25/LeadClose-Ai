
import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const agentSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().max(180).optional().default(""),
  businessBrief: z.string().trim().min(20).max(8000),
  greeting: z.string().trim().min(2).max(250),
  isPublished: z.boolean().default(true),
});

type WorkspaceResult = {
  id: string;
};

export async function GET() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const {
    data: workspace,
    error: workspaceError,
  } = await supabase
    .from("workspaces")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle()
    .overrideTypes<WorkspaceResult, { merge: false }>();

  if (workspaceError || !workspace) {
    return NextResponse.json({ agents: [] });
  }

  const { data: agents, error } = await supabase
    .from("agents")
    .select("*")
    .eq("workspace_id", workspace.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Could not load agents" },
      { status: 500 }
    );
  }

  return NextResponse.json({ agents });
}

export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = agentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ||
          "Invalid agent details",
      },
      { status: 400 }
    );
  }

  const {
    data: workspace,
    error: workspaceError,
  } = await supabase
    .from("workspaces")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle()
    .overrideTypes<WorkspaceResult, { merge: false }>();

  if (workspaceError || !workspace) {
    return NextResponse.json(
      {
        error:
          "Workspace not found. Please sign out and sign in again.",
      },
      { status: 409 }
    );
  }

  const { data: agent, error } = await supabase
    .from("agents")
    .insert({
      workspace_id: workspace.id,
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
      {
        error:
          "Could not create agent. Check your database migration.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { agent },
    { status: 201 }
  );
}
