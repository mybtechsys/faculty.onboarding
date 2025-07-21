import { use } from "react";
import RoomDetailClient from "./room-detail-client";

interface PageProps {
  params: Promise<{ roomId: string }>;
}

export default function RoomDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  
  return <RoomDetailClient roomId={resolvedParams.roomId} />;
}