"use client";

import { useActionState } from "react";
import { sendBasicContact } from "./actions";
import { fields, type BasicContactState } from "./fields";

const inputClass = "mt-1 block w-full rounded-lg border border-navy-300 px-3 py-2 text-navy-950";

export default function BasicContactForm({ initial }: { initial: BasicContactState }) {
  const [state, action, pending] = useActionState(sendBasicContact, initial, "/contact/basic");

  if (state.accepted) {
    return <p role="status" className="rounded-xl bg-navy-50 p-4">Message received. Thank you for contacting us.</p>;
  }

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="seed" value={state.seed} />
      <div hidden>
        <label htmlFor="basic-website">Leave this empty</label>
        <input id="basic-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {fields.map(({ name, label, type, autoComplete, required, limit }) => {
        const props = {
          id: `basic-${name}`, name, required, maxLength: limit, autoComplete,
          defaultValue: state.values[name], className: inputClass,
          "aria-describedby": name === "email" || name === "phone" ? "basic-contact-method" : undefined,
        };
        return (
          <div key={name}>
            <label htmlFor={props.id} className="font-medium">{label}{required ? " (required)" : ""}</label>
            {type === "textarea" ? <textarea {...props} rows={5} /> : <input {...props} type={type} />}
          </div>
        );
      })}
      {state.error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">{state.error}</p>}
      <button disabled={pending} className="rounded-full bg-navy-900 px-5 py-2.5 font-semibold text-white disabled:opacity-60">
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
