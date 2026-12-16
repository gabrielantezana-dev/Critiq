import Navbar from "@/app/components/Navbar";
import PlaceDirectory from "@/app/components/PlaceDirectory";

export default function HotelsPage() {
  return (
    <>
      <Navbar />
      <PlaceDirectory category="Hotels" />
    </>
  );
}
