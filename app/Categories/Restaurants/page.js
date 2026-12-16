import Navbar from "@/app/components/Navbar";
import PlaceDirectory from "@/app/components/PlaceDirectory";

export default function RestaurantsPage() {
  return (
    <>
      <Navbar />
      <PlaceDirectory category="Restaurants" />
    </>
  );
}
