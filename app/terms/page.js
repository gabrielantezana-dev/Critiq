import Link from "next/link";
import Navbar from "@/app/components/Navbar";

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-[78vh] bg-white px-5 py-12 sm:px-8">
        <article className="mx-auto max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-600">Critiq policies</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-zinc-950">Terms of service</h1>
          <p className="mt-2 text-sm text-zinc-500">Last updated: December 2026</p>
          <h2 className="mt-9 text-xl font-semibold text-zinc-950">Using Critiq</h2>
          <p className="mt-3 leading-7 text-zinc-700">Use Critiq lawfully and provide accurate, respectful reviews based on your own experience. Do not publish harassment, malware, confidential information, knowingly false claims, or content you do not have the right to share.</p>
          <h2 className="mt-7 text-xl font-semibold text-zinc-950">Your content</h2>
          <p className="mt-3 leading-7 text-zinc-700">You remain responsible for content you submit. By posting a review, you allow Critiq to display it as part of the service. Critiq may remove content that violates these terms or applicable law and may restrict accounts that abuse the service.</p>
          <h2 className="mt-7 text-xl font-semibold text-zinc-950">Service availability</h2>
          <p className="mt-3 leading-7 text-zinc-700">The application is provided as available and may change. These starter terms should be reviewed by the operator and updated with business contact details and jurisdiction-specific requirements before public launch.</p>
          <Link href="/" className="mt-8 inline-flex h-11 items-center rounded-full bg-zinc-950 px-5 font-semibold text-white">Return home</Link>
        </article>
      </main>
    </>
  );
}
