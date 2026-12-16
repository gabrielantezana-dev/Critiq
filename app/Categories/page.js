import Image from "next/image";
import Link from "next/link";
import Navbar from "../components/Navbar";
import { categories } from "@/lib/places";

export default function CategoriesPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[70vh] max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-600">The Critiq guide</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl">What are you in the mood for?</h1>
          <p className="mt-4 text-lg leading-8 text-zinc-600">Choose a category to explore places and read community reviews.</p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              href={`/Categories/${category.slug}`}
              key={category.slug}
              className="group flex min-h-56 items-center gap-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-red-200 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            >
              <Image src={category.image} alt="" width={100} height={100} className="h-24 w-24 shrink-0 object-contain" />
              <span>
                <span className="block text-2xl font-semibold text-zinc-950">{category.title}</span>
                <span className="mt-2 block text-sm leading-6 text-zinc-600">{category.description}</span>
                <span className="mt-4 block text-sm font-semibold text-red-600">Explore <span aria-hidden="true">→</span></span>
              </span>
            </Link>
          ))}
        </div>
      </main>
      <footer className="border-t border-zinc-200 px-5 py-6 text-center text-sm text-zinc-500">Choose a place, share what you think, and help someone else decide.</footer>
    </>
  );
}
