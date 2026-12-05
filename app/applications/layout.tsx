import Link from "next/link";

export default function ApplicationsLayout({ children }: LayoutProps<"/applications">) {
  return (
    <section aria-label="Application tracking" className="flex-1">
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-8 pt-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">Application tracking</p>
        <Link href="/applications" className="text-sm underline underline-offset-4">Application dashboard</Link>
      </div>
      {children}
    </section>
  );
}
