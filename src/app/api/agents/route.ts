
import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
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

  const { data, error } = await supabase
    .from("workspaces")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle()
    .overrideTypes<WorkspaceResult, { merge: false }>();

  if (error || !data) {
    return NextResponse.json({ agents: [] });
  }

  const result = await supabase
    .from("agents")
    .select("*")
    .eq("workspace_id", data.id)
    .order("created_at", { ascending: false });

  if (result.error) {
    return NextResponse.json(
      { error: "Could not load agents" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    agents: result.data,
  });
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
  const parsed = schema.safeParse(body);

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
    data: workspaceData,
    error: workspaceError,
  } = await supabase
    .from("workspaces")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle()
    .overrideTypes<WorkspaceResult, { merge: false }>();

  if (workspaceError || !workspaceData) {
    return NextResponse.json(
      {
        error:
          "Workspace not found. Please sign out and sign in again.",
      },
      { status: 409 }
    );
  }

  const { data, error } = await supabase
    .from("agents")
    .insert({
      workspace_id: workspaceData.id,
      name: parsed.data.name,
      description: parsed.data.description || null,
      business_brief: parsed.data.businessBrief,
      greeting: parsed.data.greeting,
      is_published: parsed.data.isPublished,
    })
    .select("id,name,is_published")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Could not create agent. Check your database migration." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { agent: data },
    { status: 201 }
  );
}
