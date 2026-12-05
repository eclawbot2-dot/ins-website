export const fields = [
  { name: "firstName", label: "First name", type: "text", autoComplete: "given-name", required: true, limit: 100 },
  { name: "lastName", label: "Last name", type: "text", autoComplete: "family-name", required: true, limit: 100 },
  { name: "email", label: "Email", type: "email", autoComplete: "email", required: false, limit: 2000 },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", required: false, limit: 2000 },
  { name: "message", label: "Message", type: "textarea", autoComplete: "off", required: true, limit: 20_000 },
] as const;

export type BasicContactState = {
  seed: string;
  values: Record<(typeof fields)[number]["name"], string>;
  error?: string;
  accepted?: boolean;
};
