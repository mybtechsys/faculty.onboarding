import { use } from "react";
import SectionDetailClient from "./section-detail-client";

interface PageProps {
  params: Promise<{ sectionId: string }>;
}

export default function SectionDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  
  return <SectionDetailClient sectionId={resolvedParams.sectionId} />;
}