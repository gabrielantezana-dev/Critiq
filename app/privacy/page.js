import Link from "next/link";
import Navbar from "@/app/components/Navbar";

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-[78vh] bg-white px-5 py-12 sm:px-8">
        <article className="mx-auto max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-600">Critiq policies</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-zinc-950">Privacy policy</h1>
          <p className="mt-2 text-sm text-zinc-500">Last updated: December 2026</p>
          <h2 className="mt-9 text-xl font-semibold text-zinc-950">Information we use</h2>
          <p className="mt-3 leading-7 text-zinc-700">Critiq uses Supabase to authenticate accounts and store submitted reviews. Account credentials are managed by Supabase Auth and are not stored directly in Critiq&apos;s application tables. Your email address and display name are used to manage your account.</p>
          <h2 className="mt-7 text-xl font-semibold text-zinc-950">Location and place information</h2>
          <p className="mt-3 leading-7 text-zinc-700">If you choose nearby search, your browser location or the city/address you enter is sent to OpenStreetMap services to find places. Critiq does not save that search location to your account. Place details are sourced from OpenStreetMap; photos appear only when directly linked to a Wikimedia Commons file, with a link to its source.</p>
          <h2 className="mt-7 text-xl font-semibold text-zinc-950">Information visible to others</h2>
          <p className="mt-3 leading-7 text-zinc-700">When you publish a review, the place name, rating, review text, category, display username, and creation time may be visible to other users. Do not include sensitive personal information in reviews or profile fields.</p>
          <h2 className="mt-7 text-xl font-semibold text-zinc-950">Contact and changes</h2>
          <p className="mt-3 leading-7 text-zinc-700">This page is a starter policy for this application and should be reviewed and completed by the operator before public launch, including an appropriate contact address and jurisdiction-specific disclosures.</p>
          <Link href="/" className="mt-8 inline-flex h-11 items-center rounded-full bg-zinc-950 px-5 font-semibold text-white">Return home</Link>
        </article>
      </main>
    </>
  );
}
