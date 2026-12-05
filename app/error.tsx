"use client";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <main className="mx-auto w-full max-w-4xl p-8" role="alert">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="mt-3 text-gray-600">We could not load this page. Please try again.</p>
      <button type="button" onClick={() => retry()} className="mt-6 rounded bg-black px-5 py-3 text-white">
        Try again
      </button>
      {error.digest ? <p className="mt-3 text-xs text-gray-500">Reference: {error.digest}</p> : null}
    </main>
  );
}
