export default function BasicContactLink() {
  return (
    <noscript>
      <p className="mb-6 rounded-xl border border-navy-200 bg-white p-4 text-navy-900">
        JavaScript is disabled.{" "}
        <a href="/contact/basic" className="font-semibold underline">
          Send us a message using the basic contact form.
        </a>
      </p>
    </noscript>
  );
}
