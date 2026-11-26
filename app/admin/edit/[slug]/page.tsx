import { notFound, redirect } from "next/navigation";
import { PostEditor } from "@/components/admin/PostEditor";
import { isAdmin } from "@/lib/admin-auth";
import { getAdminPost } from "@/lib/admin-posts";

export const dynamic = "force-dynamic";

export default async function EditPostPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!(await isAdmin())) redirect("/admin");
  const post = await getAdminPost((await params).slug);
  if (!post) notFound();
  return <PostEditor initial={post} />;
}
