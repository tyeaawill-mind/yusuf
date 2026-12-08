import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { isComplete, scoreAnswers } from "./motivation-questionnaire";

export const getMotivationProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("motivation_profiles").select("*").eq("user_id", context.userId).maybeSingle();
    if (error) throw error;
    return { profile: data ?? null };
  });

const saveSchema = z.object({
  answers: z.record(z.string().max(10), z.number().int().min(1).max(5)),
  consent: z.literal(true),
});

export const saveMotivationProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => saveSchema.parse(input))
  .handler(async ({ data, context }) => {
    if (!isComplete(data.answers)) throw new Error("Please answer every question.");
    const { scores, primaryDriver } = scoreAnswers(data.answers);
    const { data: profile, error } = await context.supabase
      .from("motivation_profiles")
      .upsert({ user_id: context.userId, answers: data.answers, scores, primary_driver: primaryDriver, consent: true, updated_at: new Date().toISOString() }, { onConflict: "user_id" })
      .select().single();
    if (error) throw error;
    return { profile };
  });

export const deleteMotivationProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { error } = await context.supabase.from("motivation_profiles").delete().eq("user_id", context.userId);
    if (error) throw error;
    return { ok: true };
  });
