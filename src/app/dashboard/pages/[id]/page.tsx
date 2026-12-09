import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getOwnerPageById } from "@/lib/data/repository";
import { PageEditorClient } from "@/components/dashboard/PageEditorClient";

export const dynamic = "force-dynamic";

export default async function DashboardPageDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const page = await getOwnerPageById(id, user.id);
  if (!page) {
    notFound();
  }

  return <PageEditorClient initialPage={page} />;
}
