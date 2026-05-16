import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center text-center px-4">
      <p className="font-heading text-8xl text-gold/20 leading-none">404</p>
      <h1 className="font-heading text-3xl text-white mt-4">Page Not Found</h1>
      <p className="mt-3 text-sm text-white/40 font-body max-w-sm">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        href="/sq"
        className="mt-8 px-6 py-2 border border-gold/50 text-gold text-sm font-body uppercase tracking-widest hover:bg-gold/10 transition-colors rounded"
      >
        Go Home
      </Link>
    </div>
  );
}
