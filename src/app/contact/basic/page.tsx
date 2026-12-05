import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { connection } from "next/server";
import BasicContactForm from "./BasicContactForm";

export const metadata: Metadata = {
  title: "Basic contact form",
  robots: { index: false },
};

export default async function BasicContactPage() {
  await connection();
  return (
    <section className="mx-auto max-w-2xl px-4 py-12 text-navy-950 sm:px-6">
      <h1 className="text-3xl font-bold">Basic contact form</h1>
      <p id="basic-contact-method" className="mb-6 mt-3">
        Send us a message without JavaScript. Provide an email address or phone number so we can reply.
      </p>
      <BasicContactForm initial={{
        seed: randomUUID(),
        values: { firstName: "", lastName: "", email: "", phone: "", message: "" },
      }} />
    </section>
  );
}
