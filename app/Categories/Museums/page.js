import Link from "next/link";
import Navbar from "@/app/components/Navbar";

const places = [["Wadsworth Atheneum, Hartford", "/MuseumCard.svg", "Art and history in an intimate setting."], ["The Met, New York City", "/MuseumCard.svg", "A deep collection for a full day of discovery."], ["The Broad, Los Angeles", "/MuseumCard.svg", "Bold contemporary art in downtown LA."]];

export default function Museums() {
    return <main className="min-h-screen bg-red-200"><Navbar /><section className="mx-auto max-w-6xl bg-white px-5 py-10"><h1 className="mb-6 text-3xl font-bold text-gray-900">Museums</h1><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{places.map(([title, image, description]) => <Link key={title} href={`/Categories/review?name=${encodeURIComponent(title)}&category=Museum`} className="overflow-hidden rounded-3xl shadow-lg ring-1 ring-gray-300 transition hover:scale-[1.02]"><img src={image} alt={`${title} image`} className="h-48 w-full object-cover" /><div className="p-5"><h2 className="font-bold text-xl text-gray-900">{title}</h2><p className="mt-2 text-gray-600">{description}</p></div></Link>)}</div></section></main>;
}
