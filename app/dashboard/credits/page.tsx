"use client";

import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Heading } from "@/components/heading";
import { Divider } from "@/components/divider";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Building2, GraduationCap, Users, Briefcase } from "lucide-react";

const sponsors = [
  { name: "C", logo: "/logo.png" },
  { name: "R", logo: "/logo.png" },
  { name: "E", logo: "/logo.png" },
  { name: "D", logo: "/logo.png" },
  { name: "I", logo: "/logo.png" },
  { name: "T", logo: "/logo.png" },
  { name: "S", logo: "/logo.png" },
];

const contributors = [
  {
    name: "DR. ARCELITA J. GASPAR",
    position: "Dean",
    department: "Institute of Arts and Sciences",
    category: "leadership",
  },
  {
    name: "JOHN ERWIN B. DINLASAN",
    position: "Dean",
    department: "Institute of Information Technology and Innovation",
    category: "leadership",
  },
  {
    name: "ENGR. JOCELYN CHAN-ENRILE",
    position: "Program Director",
    department: "Institute of Information Technology and Innovation",
    category: "management",
  },
  {
    name: "PROF. KENNETH ROBERT A. HERNANDEZ",
    position: "Program Director",
    department: "Institute of Business and Accountancy",
    category: "management",
  },
  {
    name: "PROF. MICHAEL ANGELO M. MANAYAO",
    position: "Program Director",
    department: "Institute of Business and Accountancy",
    category: "management",
  },
  {
    name: "PROF. PHIL JAN S. PENA",
    position: "Program Director",
    department: "Institute of Hospitality and Tourism Management",
    category: "management",
  },
  {
    name: "DR. CORAZON R. CRUZ",
    position: "Program Director",
    department: "Institute of Arts and Sciences",
    category: "management",
  },
  {
    name: "PROF. JOHN ERICK F. CAUZON",
    position: "Program Director",
    department: "Institute of Education",
    category: "management",
  },
  {
    name: "CHRISTOPHER LLOYD O. MERCADO",
    position: "Intern",
    department: "Government Internship Program",
    category: "support",
  },
  {
    name: "REINA T. PAYONGAYONG",
    position: "Faculty",
    department: "Institute of Information Technology and Innovation",
    category: "faculty",
  },
  {
    name: "JADE MILGRACE E. ENRIQUEZ",
    position: "Administrative Assistant",
    department: "Institute of Information Technology and Innovation",
    category: "support",
  },
  {
    name: "PAULO RAY M. RAMOS",
    position: "Intern",
    department: "Government Internship Program",
    category: "support",
  },
];

const categoryGroups = {
  leadership: {
    title: "Leadership Team",
    icon: GraduationCap,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
  },
  management: {
    title: "Program Directors",
    icon: Building2,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
  },
  faculty: {
    title: "Faculty Members",
    icon: Users,
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
  },
  support: {
    title: "Support Staff",
    icon: Briefcase,
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
  },
};

const groupedContributors = contributors.reduce((acc, contributor) => {
  if (!acc[contributor.category]) {
    acc[contributor.category] = [];
  }
  acc[contributor.category].push(contributor);
  return acc;
}, {} as Record<string, typeof contributors>);

export default function CreditPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/20">
      {/* Hero Section with Sponsors */}
      <header className="relative h-64 bg-gradient-to-br from-primary to-primary/60 overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:20px_20px]" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />

        <div className="relative h-full flex flex-col items-center justify-center px-4">
          {/* Sponsors in Banner */}
          <div className="mt-8 flex flex-wrap gap-4 items-center justify-center">
            {sponsors.map((sponsor, idx) => (
              <div
                key={`${sponsor.name}-${idx}`}
                className="group relative transition-transform hover:scale-105"
              >
                <div className="absolute inset-0 bg-white/20 rounded-xl blur-lg group-hover:bg-white/30 transition-colors" />
                <div className="relative w-16 h-16 md:w-20 md:h-20 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg flex items-center justify-center border border-white/20 group-hover:bg-white transition-colors">
                  <span className="text-2xl md:text-3xl font-bold bg-gradient-to-br from-primary to-primary/70 bg-clip-text text-transparent">
                    {sponsor.name}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content with proper spacing */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 bg-background">
        {/* Contributors Section */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Contributors
            </h2>
            <p className="text-lg text-muted-foreground">
              The dedicated team behind this project
            </p>
          </div>

          <div className="space-y-12">
            {Object.entries(categoryGroups).map(([category, group]) => {
              const members = groupedContributors[category];
              if (!members || members.length === 0) return null;
              const Icon = group.icon;

              return (
                <div key={category} className="space-y-6">
                  <div className="flex items-center gap-3 pb-4 border-b-2 border-border">
                    <Icon className={`w-6 h-6 ${group.color}`} />
                    <h3 className="text-2xl font-semibold flex-1">
                      {group.title}
                    </h3>
                    <span className="px-3 py-1 text-sm font-medium bg-muted rounded-full">
                      {members.length}
                    </span>
                  </div>

                  <div
                    className={`grid gap-6 ${
                      category === "leadership"
                        ? "grid-cols-1 md:grid-cols-2"
                        : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                    }`}
                  >
                    {members.map((person) => (
                      <Card
                        key={person.name}
                        className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                      >
                        <CardContent className="p-6">
                          <div className="flex items-start gap-4">
                            <Avatar className="w-14 h-14 ring-2 ring-offset-2 ring-border group-hover:ring-primary/30 transition-all">
                              <AvatarImage src="/logo.png" alt={person.name} />
                              <AvatarFallback
                                className={`${group.bgColor} ${group.color} font-semibold`}
                              >
                                {person.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")
                                  .slice(0, 2)}
                              </AvatarFallback>
                            </Avatar>

                            <div className="flex-1 space-y-2">
                              <h4 className="font-semibold text-lg leading-tight">
                                {person.name}
                              </h4>
                              <Badge
                                variant="secondary"
                                className={`${group.bgColor} ${group.color} ${group.borderColor} border`}
                              >
                                {person.position}
                              </Badge>
                              <p className="text-sm text-muted-foreground leading-relaxed">
                                {person.department}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
