import {
  handleApiError,
  jsonOk,
  requireAuthenticatedUser,
} from "@/lib/api-helpers";
import { getOwnerDashboardOverview } from "@/lib/data/repository";

export async function GET() {
  const { user, response } = await requireAuthenticatedUser();
  if (response || !user) return response;

  try {
    const overview = await getOwnerDashboardOverview(user.id);
    return jsonOk(overview);
  } catch (err) {
    return handleApiError(err);
  }
}
