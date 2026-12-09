import Link from "next/link";
import { Leaf, ShieldCheck, Sparkles } from "lucide-react";

const perks = [
  { icon: Sparkles, text: "Personalised stays based on your travel style" },
  { icon: Leaf, text: "Save favourites and track your trips in one place" },
  { icon: ShieldCheck, text: "Manage payments and privacy on your terms" },
];

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="mx-auto grid max-w-6xl lg:grid-cols-2 gap-0 px-4 sm:px-6 lg:px-8 py-10 md:py-16">
      <aside className="hidden lg:flex flex-col justify-between rounded-l-3xl bg-gradient-to-br from-teal-700 to-cyan-700 p-10 text-white">
        <div>
          <p className="text-sm uppercase tracking-widest text-teal-100/80">Lumina Stay</p>
          <h2 className="mt-4 text-3xl font-bold leading-tight">Travel that feels as good as it looks.</h2>
        </div>
        <ul className="space-y-4">
          {perks.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-start gap-3 text-sm text-teal-50">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <Icon className="h-4 w-4" />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </aside>

      <section className="rounded-3xl lg:rounded-l-none lg:rounded-r-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-sm">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-center text-sm text-slate-500">{footer}</div>}
          <p className="mt-6 text-center text-xs text-slate-400">
            <Link href="/" className="hover:text-teal-600">
              ← Back to home
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
