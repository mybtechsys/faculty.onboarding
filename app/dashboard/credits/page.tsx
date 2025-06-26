"use client";

import Image from "next/image";
import { Card, CardTitle } from "@/components/ui/card";
import { Heading } from "@/components/heading";
import { Divider } from "@/components/divider";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

const sponsors = [
  {
    name: "C",
    logo: "/logo.png",
  },
  {
    name: "R",
    logo: "/logo.png",
  },
  {
    name: "E",
    logo: "/logo.png",
  },
  {
    name: "D",
    logo: "/logo.png",
  },
  {
    name: "I",
    logo: "/logo.png",
  },
  {
    name: "T",
    logo: "/logo.png",
  },
  {
    name: "S",
    logo: "/logo.png",
  },
];

const contributors = [
  {
    name: "DR. ARCELITA J. GASPAR",
    position: "Dean",
    department: "Institute of Arts and Sciences",
  },
  {
    name: "JOHN ERWIN B. DINLASAN",
    position: "Dean",
    department: "Institute of Information Technology and Innovation",
  },
  {
    name: "ENGR. JOCELYN CHAN-ENRILE",
    position: "Program Director",
    department: "Institute of Information Technology and Innovation",
  },
  {
    name: "PROF. KENNETH ROBERT A. HERNANDEZ",
    position: "Program Director",
    department: "Institute of Business and Accountancy",
  },
  {
    name: "PROF. MICHAEL ANGELO M. MANAYAO",
    position: "Program Director",
    department: "Institute of Business and Accountancy",
  },
  {
    name: "PROF. PHIL JAN S. PENA",
    position: "Program Director",
    department: "Institute of Hospitality and Tourism Management",
  },
  {
    name: "DR. CORAZON R. CRUZ",
    position: "Program Director",
    department: "Institute of Arts and Sciences",
  },
  {
    name: "PROF. JOHN ERICK F. CAUZON",
    position: "Program Director",
    department: "Institute of Education",
  },
  {
    name: "CHRISTOPHER LLOYD O. MERCADO",
    position: "Intern",
    department: "Government Internship Program",
  },
  {
    name: "REINA T. PAYONGAYONG",
    position: "Faculty",
    department: "Institute of Information Technology and Innovation",
  },
  {
    name: "JADE MILGRACE E. ENRIQUEZ",
    position: "Administrative Assistant",
    department: "Institute of Information Technology and Innovation",
  },
  {
    name: "PAULO RAY M. RAMOS",
    position: "Intern",
    department: "Government Internship Program",
  },
];

const roleOrder: Record<string, number> = {
  "Project Sponsor": 1,
  "Project Developer": 2,
  "Systems Expert": 3,
  "System Designer": 4,
  "Consultant": 5,
  "System Tester": 6,
  "Encoder": 7,
};

function getContributorColSpan(person: { position: string; department: string }) {
  return person.position === "Dean" ? "col-span-3" : "";
}

const sortedContributors = [...contributors].sort(
  (a, b) => (roleOrder[a.department] || 99) - (roleOrder[b.department] || 99)
);

export default function CreditPage() {
  return (
    <div className="max-w-3xl mx-auto py-8 space-y-8">
      <div className="relative w-screen left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] h-52 md:h-64 flex items-center justify-center bg-gradient-to-r from-primary/80 to-secondary/80">
        <Image
          src="/logo.png"
          alt="Credit Banner"
          fill
          className="object-contain opacity-30"
          priority
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
          <div className="text-7xl font-bold bg-gradient-to-b from-white to-primary bg-clip-text text-transparent drop-shadow-lg">Credits</div>
        </div>
      </div>

      <section className="relative">
        {/* Sticky/fixed background logo for the entire page, perfectly centered */}
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none select-none z-0">
          <Image
            src="/logo.png"
            alt="Sponsors Background Logo"
            width={400}
            height={400}
            className="opacity-10 blur-sm grayscale"
            aria-hidden="true"
            priority={false}
          />
        </div>
        <Heading level={2} className="mb-4 relative z-10">Sponsors</Heading>
        <div className="flex flex-wrap gap-6 items-center justify-center relative z-10">
          {sponsors.map((sponsor, idx) => (
            <a
              key={`${sponsor.name}-${idx}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-2 hover:scale-105 transition-transform"
            >
              <div className="w-16 h-16 flex items-center justify-center bg-white rounded-lg shadow">
                {/* If sponsor.logo is not available, show initials or fallback */}
                <span className="text-lg font-bold text-primary">{sponsor.name[0]}</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      <Divider />

      <section >
        <Heading level={2} className="mb-4">Contributors</Heading>
        <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
          {sortedContributors.map((person) => (
            <Card
              key={person.name}
              className={`flex flex-col items-center gap-4 p-6 ${getContributorColSpan(person)}`}
            >
              <Avatar className="w-16 h-16 mb-2">
                <AvatarImage src="/logo.png" alt={person.name} />
                <AvatarFallback>
                  {person.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <CardTitle className="text-lg font-semibold text-center">{person.name}</CardTitle>
              <div className="text-md text-center font-bold text-primary underline">{person.position}</div>
              <div className="text-sm text-muted-foreground text-center">{person.department}</div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
} 