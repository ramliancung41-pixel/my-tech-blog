import { redirect } from "next/navigation";
import { PostEditor } from "@/components/admin/PostEditor";
import { isAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function NewPostPage() {
  if (!(await isAdmin())) redirect("/admin");
  return <PostEditor />;
}
