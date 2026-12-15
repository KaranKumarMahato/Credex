import { Report } from "./types";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

type SB = {
  from: (t: string) => {
    upsert: (row: Record<string, unknown>) => Promise<{ error: { message: string } | null }>;
    select: (cols: string) => {
      eq: (col: string, val: string) => { single: () => Promise<{ data: { data: Report } | null; error: unknown }> };
    };
    insert: (row: Record<string, unknown>) => Promise<{ error: unknown }>;
  };
};

let supabase: SB | null = null;
if (SUPABASE_URL && SUPABASE_KEY) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { createClient } = require("@supabase/supabase-js");
  supabase = createClient(SUPABASE_URL, SUPABASE_KEY) as SB;
}

const memory = new Map<string, Report>();

export async function saveReport(report: Report): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from("reports").upsert({ id: report.id, data: report });
    if (error) throw new Error(error.message);
    return;
  }
  memory.set(report.id, report);
}

export async function getReport(id: string): Promise<Report | null> {
  if (supabase) {
    const { data, error } = await supabase.from("reports").select("data").eq("id", id).single();
    if (error || !data) return null;
    return (data as { data: Report }).data;
  }
  return memory.get(id) || null;
}

export function isPersistent(): boolean {
  return !!supabase;
}
