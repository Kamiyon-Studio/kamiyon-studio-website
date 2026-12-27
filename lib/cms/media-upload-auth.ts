import { createClient } from "@sanity/client";
import { apiVersion, projectId } from "@/sanity/env";

export async function authorizeMediaUpload(token: string): Promise<"allowed" | "denied" | "unavailable"> {
  try {
    const client = createClient({ projectId, apiVersion, token, useCdn: false, timeout: 10_000 });
    const project = await client.projects.getById(projectId);
    const allowed = ["administrator", "editor", "developer"];
    return project.members.some(member => {
      if (!member.isCurrentUser || member.isRobot) return false;
      const roles = (member as { roles?: { name: string }[] }).roles;
      return roles ? roles.some(role => allowed.includes(role.name)) : allowed.includes(member.role);
    }) ? "allowed" : "denied";
  } catch (error) {
    const status = error && typeof error === "object" && "statusCode" in error ? error.statusCode : undefined;
    return status === 401 || status === 403 || status === 404 ? "denied" : "unavailable";
  }
}
