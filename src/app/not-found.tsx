import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 py-16">
      <h1 className="font-display text-2xl font-semibold text-base-content">Page not found</h1>
      <p className="text-base-content/70">The page you’re looking for doesn’t exist.</p>
      <Link href="/" className="btn btn-primary">
        Home
      </Link>
    </div>
  );
}
