"use server";

import { createHash, randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { POST as submitLead } from "@/app/api/quote/route";
import { issueLeadContext, validSubmissionId } from "@/lib/lead-context";
import { fields, type BasicContactState } from "./fields";

function submissionId(seed: string, values: BasicContactState["values"]): string {
  const bytes = createHash("sha256").update(JSON.stringify([seed, values])).digest();
  // Preserve identity on an unchanged native retry and use a new identity after an edit.
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = bytes.subarray(0, 16).toString("hex");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

export async function sendBasicContact(
  _previous: BasicContactState,
  form: FormData,
): Promise<BasicContactState> {
  const suppliedSeed = form.get("seed");
  const seed = typeof suppliedSeed === "string" && validSubmissionId(suppliedSeed) ? suppliedSeed : randomUUID();
  const values = { firstName: "", lastName: "", email: "", phone: "", message: "" };
  let tooLong = false;
  for (const field of fields) {
    const value = form.get(field.name);
    if (typeof value !== "string") continue;
    if (value.length > field.limit) {
      tooLong = true;
      continue;
    }
    values[field.name] = value;
  }
  const state = { seed, values };
  if (tooLong) return { ...state, error: "One or more fields were too long. Check the field limits and reenter those fields." };
  if (!values.firstName.trim() || !values.lastName.trim() || !values.message.trim()) {
    return { ...state, error: "Enter your first name, last name and message." };
  }
  if (!values.email.trim() && !values.phone.trim()) {
    return { ...state, error: "Please provide an email or phone number so we can get back to you." };
  }

  const key = process.env.LEAD_INTAKE_KEY;
  const id = submissionId(seed, values);
  const context = key && issueLeadContext("contact", id, key);
  if (!context) return { ...state, error: "The request service is temporarily unavailable. Your details are still here; please try again." };

  const edgeAddress = (await headers()).get("x-vercel-forwarded-for");
  const intakeHeaders = new Headers({ "content-type": "application/json", "idempotency-key": id });
  if (edgeAddress) intakeHeaders.set("x-vercel-forwarded-for", edgeAddress);
  const website = form.get("website");
  // Dispatch in-process. The existing intake keeps ownership of its visitor and upstream checks.
  const response = await submitLead(new Request("http://127.0.0.1/api/quote", {
    method: "POST",
    headers: intakeHeaders,
    body: JSON.stringify({ ...values, context, website: typeof website === "string" ? website : "" }),
  }));
  const result = await response.json();
  if (response.ok && result.accepted === true) {
    return { seed, values: { firstName: "", lastName: "", email: "", phone: "", message: "" }, accepted: true };
  }
  return { ...state, error: result.error };
}
