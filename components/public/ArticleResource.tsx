// Worksheets are authored for particular articles, not injected into unrelated pages.
const resources: Record<string, { name: string; file: string; instructions: string }> = {
  "how-domain-name-resolution-works-behind-the-scenes": {
    name: "DNS troubleshooting log",
    file: "dns-troubleshooting-log.csv",
    instructions: "Replace example.org with a domain you own or administer. Record the expected DNS records from your hosting dashboard before comparing answers. Make one authorised change at a time and repeat the original test. A DNS answer alone does not prove that HTTPS is configured correctly.",
  },
  "designing-a-small-project-that-demonstrates-file-checksums": {
    name: "File integrity experiment worksheet",
    file: "file-integrity-lab.csv",
    instructions: "Use test files only. Run Get-FileHash -Algorithm SHA256 for each file, enter the full digest and compare it with your baseline. An unchanged copy should match; a modified file should not. Record real observations rather than filling in an assumed result.",
  },
  "how-to-design-a-repeatable-process-for-supplier-evaluation": {
    name: "Supplier comparison worksheet",
    file: "supplier-evaluation-worksheet.csv",
    instructions: "Compare equivalent quantities and currencies, record quotes and evidence, and mark unknown costs or terms instead of treating them as zero. Document why a supplier was selected. Keep confidential quotations in a private copy.",
  },
  "how-to-design-a-repeatable-process-for-invoice-numbering": {
    name: "Invoice reference log",
    file: "invoice-numbering-log.csv",
    instructions: "Use the log to record assigned references and reconcile cancellations or corrections. Keep an existing reference when documenting an amendment according to your accounting process; do not reuse numbers silently. This worksheet is not a tax-compliance system.",
  },
};

export default function ArticleResource({ slug }: { slug: string }) {
  const resource = resources[slug];
  if (!resource) return null;
  return (
    <section aria-label="Practical reader worksheet" className="border border-slate-300 rounded-lg p-5 my-8">
      <h2 className="text-xl font-bold mb-2">{resource.name}</h2>
      <p className="leading-relaxed mb-4">{resource.instructions}</p>
      <a href={`/reader-resources/${resource.file}`} download className="underline font-semibold">
        Download blank CSV worksheet
      </a>
      <p className="text-sm mt-2">Open in Excel, Google Sheets or another spreadsheet application. No registration is required.</p>
    </section>
  );
}
