export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Table<Row, Insert = Partial<Row>, Update = Partial<Row>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      workspaces: Table<{
        id: string; owner_id: string; name: string; slug: string; created_at: string;
      }>;
      agents: Table<{
        id: string; workspace_id: string; name: string; description: string | null;
        business_brief: string; greeting: string; is_published: boolean;
        created_at: string; updated_at: string;
      }>;
      conversations: Table<{
        id: string; agent_id: string; visitor_name: string | null; visitor_email: string | null;
        visitor_token: string; status: string; lead_temperature: string; created_at: string; updated_at: string;
      }>;
      messages: Table<{
        id: string; conversation_id: string; role: string; content: string; created_at: string;
      }>;
      leads: Table<{
        id: string; workspace_id: string; agent_id: string; conversation_id: string;
        name: string; email: string; offer_snippet: string | null; status: string; created_at: string;
      }>;
      feedback: Table<{
        id: string; user_id: string; display_name: string | null; rating: number;
        content: string; is_public: boolean; approved: boolean; created_at: string; updated_at: string;
      }>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
