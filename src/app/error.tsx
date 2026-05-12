"use client";

type ErrorPageProps = {
  error: Error;
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-3 p-6">
      <p>Something went wrong</p>
      <p className="text-sm text-zinc-600">{error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="w-fit rounded border border-zinc-400 px-3 py-2"
      >
        Try again
      </button>
    </main>
  );
}
