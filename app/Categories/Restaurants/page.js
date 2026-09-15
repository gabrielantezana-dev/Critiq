import Navbar from "@/app/components/Navbar";
import Link from "next/link";

function CategoryCard({ imageSrc, title, description }) {
  return (
    <div className="max-w-sm rounded-3xl overflow-hidden shadow-lg ring-3 ring-gray-500 cursor-pointer transition-transform hover:scale-[1.05] duration-200 hover:brightness-75 dark:ring-gray-100">
      <img
        src={imageSrc}
        alt={`${title} Image`}
        width={400}
        height={30}
        className="flex text-black"
      />

      <div className="px-6 py-4">
        <div className="font-bold text-xl mb-2">{title}</div>
        <p className="text-gray-700 text-base">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function Home() {
  const restaurants = [
    ["Amara at Paraiso, Miami", "/RestaurantCard.svg", "Modern dining with waterfront views."],
    ["Cafe Image, New York", "/CafeImage.svg", "A relaxed neighborhood favorite."],
    ["The Garden Table, Austin", "/RestaurantCard.svg", "Seasonal plates and local ingredients."],
    ["Sunset Kitchen, Los Angeles", "/CafeImage.svg", "Casual meals with a memorable view."],
    ["Market House, Chicago", "/RestaurantCard.svg", "Comfort food made for sharing."],
    ["Harbor Room, Seattle", "/CafeImage.svg", "Fresh flavors near the water."],
  ];

  return (
    <div className="flex min-h-screen items-center justify-center bg-red-200 font-sans">

      {/*Main stuff*/}

      <main className="flex-5 min-h-screen w-full flex-col items-center justify-top py-0 px-0 bg-white">
        <Navbar />
        <div className="flex flex-col items-center gap-6 text-center">
          {/*First Row*/}
          <div className="flex flex-wrap items-center justify-left gap-4 mt-7 mx-5">
            {restaurants.map(([title, imageSrc, description]) => (
              <Link key={title} href={`/Categories/review?name=${encodeURIComponent(title)}&category=Restaurant`}>
                <CategoryCard imageSrc={imageSrc} title={title} description={description} />
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}