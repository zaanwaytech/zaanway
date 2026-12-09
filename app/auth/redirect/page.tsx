import { redirect } from "next/navigation";
import { resolveAuthenticatedUserDestination } from "@/lib/auth-destination";

export const dynamic = "force-dynamic";

export default async function AuthRedirectPage() {
  const destination = await resolveAuthenticatedUserDestination();
  redirect(destination);
}
