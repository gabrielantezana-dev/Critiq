import Link from "next/link";
import Navbar from "@/app/components/Navbar";

const places = [
    ["Central Park, New York City", "/ParkCard.svg", "A classic urban escape with room to wander."],
    ["Balboa Park, San Diego", "/ParkCard.svg", "Gardens, museums, and open-air paths."],
    ["Zilker Park, Austin", "/ParkCard.svg", "A lively green space for sunny afternoons."],
];

export default function Parks() {
    return <main className="min-h-screen bg-red-200"><Navbar /><section className="mx-auto max-w-6xl bg-white px-5 py-10"><h1 className="mb-6 text-3xl font-bold text-gray-900">Parks</h1><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{places.map(([title, image, description]) => <Link key={title} href={`/Categories/review?name=${encodeURIComponent(title)}&category=Park`} className="overflow-hidden rounded-3xl shadow-lg ring-1 ring-gray-300 transition hover:scale-[1.02]"><img src={image} alt={`${title} image`} className="h-48 w-full object-cover" /><div className="p-5"><h2 className="font-bold text-xl text-gray-900">{title}</h2><p className="mt-2 text-gray-600">{description}</p></div></Link>)}</div></section></main>;
}
