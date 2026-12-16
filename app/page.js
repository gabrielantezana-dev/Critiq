import Image from "next/image";
import Link from "next/link";
import Navbar from "./components/Navbar";
import PlaceDirectory from "./components/PlaceDirectory";
import { categories } from "@/lib/places";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <section className="relative overflow-hidden bg-zinc-950 text-white">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-red-900/50 via-zinc-950 to-zinc-950" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-300">Real places. Real experiences.</p>
              <h1 className="mt-5 max-w-2xl text-5xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">
                Make your next choice a good one.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-300">
                Find a stay, a meal, or a new favorite place with honest reviews from people who have been there.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/Categories" className="inline-flex h-12 items-center rounded-full bg-red-500 px-6 font-semibold text-white transition hover:bg-red-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  Explore places
                </Link>
                <Link href="/signup" className="inline-flex h-12 items-center rounded-full border border-white/30 px-6 font-semibold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  Share your experience
                </Link>
              </div>
              <div className="mt-10 flex items-center gap-3 text-sm text-zinc-400">
                <span className="text-red-300" aria-hidden="true">✦</span>
                <span>Discover places. Share real experiences.</span>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-xl">
              <div className="absolute -inset-4 rounded-[2rem] bg-red-500/20 blur-2xl" />
              <Image
                src="/Categories.svg"
                alt="Illustrated guide to the places you can explore on Critiq"
                width={960}
                height={640}
                preload
                className="relative h-auto w-full rounded-3xl border border-white/10 bg-white p-3 shadow-2xl"
              />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-600">Find your corner</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">Explore by category</h2>
            </div>
            <Link href="/Categories" className="font-semibold text-red-600 hover:text-red-700">All categories <span aria-hidden="true">→</span></Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/Categories/${category.slug}`}
                className="group rounded-2xl border border-zinc-200 bg-white p-5 transition hover:-translate-y-1 hover:border-red-200 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-red-50 p-2">
                  <Image src={category.image} alt="" width={64} height={64} className="h-full w-full object-contain" />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-zinc-950">{category.title}</h3>
                <p className="mt-1 text-sm leading-6 text-zinc-600">{category.description}</p>
                <span className="mt-4 inline-block text-sm font-semibold text-red-600 group-hover:underline">Browse {category.title}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="border-y border-zinc-200 bg-zinc-50">
          <PlaceDirectory category="All" compact />
        </section>
      </main>
      <footer className="bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-7 text-sm text-zinc-500 sm:px-8">
          <p>© {new Date().getFullYear()} Critiq. Make every outing count.</p>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:text-zinc-900">Privacy</Link>
            <Link href="/terms" className="hover:text-zinc-900">Terms</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
