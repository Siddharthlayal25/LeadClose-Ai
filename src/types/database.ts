
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

/**
 * Explicit Supabase table definitions.
 * Every table has a Row, Insert and Update type.
 */
type Table<
  Row extends Record<string, unknown>,
  Insert extends Record<string, unknown>,
  Update extends Record<string, unknown>
> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      workspaces: Table<
        {
          id: string;
          owner_id: string;
          name: string;
          slug: string;
          created_at: string;
        },
        {
          id?: string;
          owner_id: string;
          name?: string;
          slug: string;
          created_at?: string;
        },
        {
          name?: string;
          slug?: string;
        }
      >;

      agents: Table<
        {
          id: string;
          workspace_id: string;
          name: string;
          description: string | null;
          business_brief: string;
          greeting: string;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          workspace_id: string;
          name: string;
          description?: string | null;
          business_brief: string;
          greeting?: string;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        },
        {
          workspace_id?: string;
          name?: string;
          description?: string | null;
          business_brief?: string;
          greeting?: string;
          is_published?: boolean;
          updated_at?: string;
        }
      >;

      conversations: Table<
        {
          id: string;
          agent_id: string;
          visitor_name: string | null;
          visitor_email: string | null;
          visitor_token: string;
          status: string;
          lead_temperature: string;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          agent_id: string;
          visitor_name?: string | null;
          visitor_email?: string | null;
          visitor_token: string;
          status?: string;
          lead_temperature?: string;
          created_at?: string;
          updated_at?: string;
        },
        {
          visitor_name?: string | null;
          visitor_email?: string | null;
          status?: string;
          lead_temperature?: string;
          updated_at?: string;
        }
      >;

      messages: Table<
        {
          id: string;
          conversation_id: string;
          role: string;
          content: string;
          created_at: string;
        },
        {
          id?: string;
          conversation_id: string;
          role: string;
          content: string;
          created_at?: string;
        },
        {
          role?: string;
          content?: string;
        }
      >;

      leads: Table<
        {
          id: string;
          workspace_id: string;
          agent_id: string;
          conversation_id: string;
          name: string;
          email: string;
          offer_snippet: string | null;
          status: string;
          created_at: string;
        },
        {
          id?: string;
          workspace_id: string;
          agent_id: string;
          conversation_id: string;
          name: string;
          email: string;
          offer_snippet?: string | null;
          status?: string;
          created_at?: string;
        },
        {
          name?: string;
          email?: string;
          offer_snippet?: string | null;
          status?: string;
        }
      >;

      feedback: Table<
        {
          id: string;
          user_id: string;
          display_name: string | null;
          rating: number;
          content: string;
          is_public: boolean;
          approved: boolean;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          display_name?: string | null;
          rating: number;
          content: string;
          is_public?: boolean;
          approved?: boolean;
          created_at?: string;
          updated_at?: string;
        },
        {
          display_name?: string | null;
          rating?: number;
          content?: string;
          is_public?: boolean;
          approved?: boolean;
          updated_at?: string;
        }
      >;
    };

    Views: {
      [_ in never]: never;
    };

    Functions: {
      [_ in never]: never;
    };

    Enums: {
      [_ in never]: never;
    };

    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
