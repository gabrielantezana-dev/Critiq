import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-red-200 flex items-center justify-center p-6">
      <div className="bg-white rounded-xl p-10 max-w-lg text-center shadow-lg">
        <p className="text-red-500 font-bold">404</p>
        <h1 className="text-3xl font-semibold mt-2">Page not found</h1>
        <p className="text-zinc-600 mt-3">The page you requested does not exist or may have moved.</p>
        <Link href="/" className="inline-flex mt-6 h-12 items-center justify-center rounded-full bg-black px-6 text-white">
          Return home
        </Link>
      </div>
    </main>
  );
}
