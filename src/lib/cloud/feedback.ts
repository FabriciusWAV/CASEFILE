import { cloudConfigured, getCloud } from "./client";

export const APP_VERSION = "alpha-1";

export type FeedbackKind = "fejl" | "forslag" | "svaerhed" | "andet";

export interface FeedbackInput {
  kind: FeedbackKind;
  message: string;
  rating?: number | null;
  caseId?: string | null;
  contact?: string | null;
}

export const feedbackAvailable = cloudConfigured;

/**
 * Sends alpha feedback to Supabase (table `feedback`, insert-only for players).
 * The page path and browser are attached so bugs can be reproduced; nothing else is collected.
 */
export async function sendFeedback(input: FeedbackInput): Promise<void> {
  const cloud = await getCloud();
  const { data: auth } = await cloud.auth.getSession();
  const { error } = await cloud.from("feedback").insert({
    kind: input.kind,
    message: input.message.trim().slice(0, 4000),
    rating: input.rating ?? null,
    case_id: input.caseId ?? null,
    contact: input.contact?.trim().slice(0, 200) || null,
    page: window.location.pathname.slice(0, 200),
    client: navigator.userAgent.slice(0, 300),
    app_version: APP_VERSION,
    user_id: auth.session?.user.id ?? null,
  });
  if (error) throw new Error(error.message);
}
