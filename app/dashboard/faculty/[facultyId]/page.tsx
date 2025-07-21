import { use } from "react";
import FacultyDetailClient from "./faculty-detail-client";

interface PageProps {
  params: Promise<{ facultyId: string }>;
}

export default function FacultyDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  
  return <FacultyDetailClient facultyId={resolvedParams.facultyId} />;
}