"use client";

export default function Error({ reset }) {
  return (
    <main className="min-h-screen bg-red-200 flex items-center justify-center p-6">
      <div className="bg-white rounded-xl p-10 max-w-lg text-center shadow-lg">
        <h1 className="text-3xl font-semibold">Something went wrong</h1>
        <p className="text-zinc-600 mt-3">Please try again. Your data has not been removed.</p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-6 h-12 rounded-full bg-red-500 px-6 text-white"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
