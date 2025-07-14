import { withAPIHandler } from "@/app/api/utils/api-handler";
import backendClient from "@/app/api/utils/backend-client";

export const GET = withAPIHandler(async () => {
  const response = await backendClient.get("/api/v1/dashboard/activities");
  return Response.json(response.data);
});