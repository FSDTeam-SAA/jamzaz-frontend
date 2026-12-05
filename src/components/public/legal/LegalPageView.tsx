/**
 * Terms & Conditions and Privacy Policy. The text is written by the admin in the
 * admin dashboard and read from the API (already cleaned there, so it is safe to
 * render as HTML). Pages are rebuilt at most once a minute.
 */

import { FileText, Mail } from "lucide-react";

export type LegalPageKey = "terms" | "privacy";

interface LegalPage {
  key: LegalPageKey;
  title: string;
  summary: string;
  content: string;
  updatedAt: string | null;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export const LEGAL_FALLBACK_TITLE: Record<LegalPageKey, string> = {
  terms: "Terms & Conditions",
  privacy: "Privacy Policy",
};

export async function getLegalPage(key: LegalPageKey): Promise<LegalPage | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/pages/${key}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const body = (await res.json()) as { data?: LegalPage };
    return body.data ?? null;
  } catch {
    return null;
  }
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/&amp;|&/g, "and")
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function decode(text: string) {
  return text
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

/** Gives every section heading an id, and returns the list for "On this page". */
function withSectionLinks(html: string) {
  const sections: { id: string; label: string }[] = [];
  const used = new Set<string>();
  const content = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_match, inner: string) => {
    let id = slugify(inner) || "section";
    while (used.has(id)) id += "-2";
    used.add(id);
    sections.push({ id, label: decode(inner) });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { content, sections };
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

function Title({ title }: { title: string }) {
  const words = title.split(" ");
  if (words.length < 2) return <>{title}</>;
  return (
    <>
      {words.slice(0, -1).join(" ")} <span className="text-[#00D1FF]">{words.at(-1)}</span>
    </>
  );
}

export async function LegalPageView({ pageKey }: { pageKey: LegalPageKey }) {
  const page = await getLegalPage(pageKey);
  const { content, sections } = page ? withSectionLinks(page.content) : { content: "", sections: [] };

  return (
    <div className="relative overflow-hidden text-white">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[min(900px,100%)] -translate-x-1/2 rounded-full bg-[#00D1FF]/10 blur-[120px]" />

      <header className="relative mx-auto max-w-6xl px-5 pt-16 pb-10 sm:px-6 md:pt-24 md:pb-14">
        <div className="flex items-start gap-4 sm:gap-6">
          <div className="hidden size-14 shrink-0 items-center justify-center rounded-2xl border border-[#00D1FF]/30 bg-[#00D1FF]/10 sm:flex md:size-16">
            <FileText className="size-7 text-[#00D1FF] md:size-8" />
          </div>
          <div className="min-w-0 space-y-4">
            <h1 className="text-4xl leading-tight font-bold sm:text-5xl md:text-6xl">
              <Title title={page?.title ?? LEGAL_FALLBACK_TITLE[pageKey]} />
            </h1>
            {page?.summary && <p className="max-w-3xl text-base leading-relaxed text-gray-300 sm:text-lg">{page.summary}</p>}
            {page?.updatedAt && (
              <p className="text-sm font-medium text-gray-500">Last updated: {dateFormat.format(new Date(page.updatedAt))}</p>
            )}
          </div>
        </div>
      </header>

      <div className="relative mx-auto max-w-6xl px-5 pb-20 sm:px-6 md:pb-28">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#00D1FF]/40 to-transparent" />

        {page ? (
          <div className="mt-10 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
            {sections.length > 1 && (
              <nav aria-label="On this page" className="hidden lg:block">
                <div className="sticky top-28 space-y-3">
                  <p className="text-xs font-semibold tracking-wider text-gray-500 uppercase">On this page</p>
                  <ul className="space-y-2 border-l border-white/10">
                    {sections.map((s) => (
                      <li key={s.id}>
                        <a
                          href={`#${s.id}`}
                          className="-ml-px block border-l border-transparent py-0.5 pl-4 text-sm text-gray-400 transition-colors hover:border-[#00D1FF] hover:text-white"
                        >
                          {s.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </nav>
            )}

            <article
              className={`legal-content min-w-0 rounded-3xl border border-white/10 bg-black/30 p-6 sm:p-10 ${sections.length > 1 ? "" : "lg:col-span-2"}`}
              dangerouslySetInnerHTML={{ __html: content }}
            />
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-white/10 bg-black/30 p-8 text-center sm:p-12">
            <p className="text-lg font-semibold">This page could not be loaded right now.</p>
            <p className="mt-2 text-gray-400">Please refresh in a minute.</p>
          </div>
        )}

        <div className="mt-10 flex flex-col items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <p className="text-gray-300">Questions about this page?</p>
          <a
            href="/contact"
            className="inline-flex items-center gap-2 rounded-xl bg-[#00D1FF] px-5 py-2.5 font-semibold text-black transition-opacity hover:opacity-90"
          >
            <Mail className="size-4" /> Contact us
          </a>
        </div>
      </div>
    </div>
  );
}
