import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const leadSchema = z.object({
  email: z.string().email(),
  company: z.string().max(100).optional(),
  role: z.string().max(100).optional(),
  spendBand: z.string().max(50).optional(),
  reportId: z.string().uuid(),
});

const ipHits = new Map<string, { count: number; reset: number }>();
function rateLimit(ip: string): boolean {
  const now = Date.now();
  const e = ipHits.get(ip);
  if (!e || now > e.reset) { ipHits.set(ip, { count: 1, reset: now + 60_000 }); return true; }
  if (e.count >= 10) return false;
  e.count++;
  return true;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(ip)) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const { email, company, role, spendBand, reportId } = parsed.data;
  const reportUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/report/${reportId}`;

  // store lead if Supabase configured
  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (SUPABASE_URL && SUPABASE_KEY) {
    const { createClient } = await import("@supabase/supabase-js");
    const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
    await sb.from("leads").insert({ email, company, role, spend_band: spendBand, report_id: reportId });
  }

  // send transactional email if Resend configured
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const { Resend } = await import("resend");
      const resend = new Resend(resendKey);
      await resend.emails.send({
        from: process.env.RESEND_FROM || "Meterline <onboarding@resend.dev>",
        to: email,
        subject: "Your LLM cost report",
        html: `<p>Here is your report: <a href="${reportUrl}">${reportUrl}</a></p>`,
      });
    } catch {
      // ignore email failure
    }
  }

  return NextResponse.json({ ok: true });
}
