import Link from "next/link";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { LoginForm } from "@/components/admin/LoginForm";
import { formatDate } from "@/lib/format";
import { isAdmin } from "@/lib/admin-auth";
import { readAdminPosts } from "@/lib/admin-posts";
import { getPosts } from "@/lib/content";
import { getViewStats, type ViewStats } from "@/lib/views";
import { logout } from "./actions";

export const dynamic = "force-dynamic";

const empty: ViewStats = { total: 0, last7: 0, today: 0 };
const number = new Intl.NumberFormat("en");

export default async function AdminPage() {
  if (!(await isAdmin())) return <LoginForm />;

  const [adminPosts, allPosts] = await Promise.all([readAdminPosts(), getPosts()]);
  const posts = adminPosts.sort((a, b) => (a.date < b.date ? 1 : -1));
  const stats = await getViewStats(allPosts.map((post) => post.slug)).catch(() => null);
  const statFor = (slug: string) => stats?.get(slug) ?? empty;

  const totals = allPosts.reduce(
    (sum, post) => {
      const s = statFor(post.slug);
      return { today: sum.today + s.today, last7: sum.last7 + s.last7, total: sum.total + s.total };
    },
    { ...empty },
  );
  const mostRead = [...allPosts]
    .map((post) => ({ post, ...statFor(post.slug) }))
    .filter((row) => row.total > 0)
    .sort((a, b) => b.last7 - a.last7 || b.total - a.total)
    .slice(0, 15);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-accent">Private dashboard · only you can see this</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">Your posts and readers</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Read counts are visible only here. Each reader is counted once per visit, and your own visits while signed
            in are not counted.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/new"
            className="rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90"
          >
            New post
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="rounded-full border border-border px-4 py-2.5 text-sm text-foreground transition-colors hover:border-accent"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>

      {stats === null ? (
        <p className="mt-6 rounded-xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
          Read counting is not connected yet. It starts automatically once the view database is linked to the site.
        </p>
      ) : (
        <dl className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Reads today", value: totals.today },
            { label: "Last 7 days", value: totals.last7 },
            { label: "All time", value: totals.total },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-border bg-card p-5">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-muted">{item.label}</dt>
              <dd className="mt-2 text-3xl font-semibold tracking-tight text-foreground">{number.format(item.value)}</dd>
            </div>
          ))}
        </dl>
      )}

      <h2 className="mt-12 text-xl font-semibold tracking-tight text-foreground">Posts you published</h2>
      {posts.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border p-10 text-center">
          <p className="text-lg font-semibold text-foreground">No posts yet</p>
          <p className="mt-2 text-sm text-muted">Click New post to write your first one.</p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">
          {posts.map((post) => {
            const s = statFor(post.slug);
            return (
              <li key={post.slug} className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{post.title}</p>
                  <p className="mt-1 font-mono text-xs text-muted">
                    {post.category} · {formatDate(post.date)}
                  </p>
                  {stats ? (
                    <p className="mt-2 text-sm text-prose">
                      <span className="font-semibold text-foreground">{number.format(s.total)}</span> reads ·{" "}
                      {number.format(s.last7)} this week · {number.format(s.today)} today
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:border-accent"
                  >
                    View
                  </Link>
                  <Link
                    href={`/admin/edit/${post.slug}`}
                    className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:border-accent"
                  >
                    Edit
                  </Link>
                  <DeleteButton slug={post.slug} title={post.title} />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {stats ? (
        <>
          <h2 className="mt-12 text-xl font-semibold tracking-tight text-foreground">Most read on the site</h2>
          <p className="mt-1 text-sm text-muted">All {allPosts.length} guides, sorted by reads this week.</p>
          {mostRead.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted">
              No reads counted yet. Numbers appear here as visitors open guides.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
              <table className="w-full min-w-[32rem] text-left text-sm">
                <thead className="border-b border-border font-mono text-[11px] uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-3 font-medium">Guide</th>
                    <th className="px-3 py-3 text-right font-medium">Today</th>
                    <th className="px-3 py-3 text-right font-medium">7 days</th>
                    <th className="px-5 py-3 text-right font-medium">All time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {mostRead.map((row) => (
                    <tr key={row.post.slug}>
                      <td className="max-w-[24rem] px-5 py-3">
                        <Link href={`/blog/${row.post.slug}`} className="line-clamp-1 text-foreground hover:text-accent">
                          {row.post.title}
                        </Link>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-prose">{number.format(row.today)}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-prose">{number.format(row.last7)}</td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums text-foreground">
                        {number.format(row.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : null}
    </>
  );
}
