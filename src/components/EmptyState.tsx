import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  icon?: ReactNode;
};

/** حالة فراغ موحدة (سلة فارغة، لا نتائج بحث...) */
export function EmptyState({ title, description, actionLabel, actionHref, icon }: Props) {
  return (
    <div
      role="status"
      className="animate-rise mx-auto max-w-md rounded-2xl border border-dashed border-sand-200 bg-white px-6 py-14 text-center"
    >
      {icon && <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-600">{icon}</div>}
      <h2 className="text-xl font-extrabold text-ink-900">{title}</h2>
      <p className="mt-2 leading-relaxed text-ink-500">{description}</p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-6 inline-block rounded-xl bg-brand-600 px-6 py-3 font-bold text-white transition-colors hover:bg-brand-700"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
