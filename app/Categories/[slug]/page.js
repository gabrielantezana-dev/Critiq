import { notFound } from "next/navigation";
import Navbar from "@/app/components/Navbar";
import PlaceDirectory from "@/app/components/PlaceDirectory";
import { categories } from "@/lib/places";

export function generateStaticParams() {
  return categories
    .filter((category) => !["Hotels", "Restaurants"].includes(category.slug))
    .map((category) => ({ slug: category.slug }));
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const category = categories.find((item) => item.slug.toLowerCase() === slug.toLowerCase());

  if (!category) notFound();

  return (
    <>
      <Navbar />
      <PlaceDirectory key={category.slug} category={category.title} />
    </>
  );
}
