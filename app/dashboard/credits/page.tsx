"use client";

import Image from "next/image";
import { Card, CardTitle } from "@/components/ui/card";
import { Heading } from "@/components/heading";
import { Divider } from "@/components/divider";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const sponsors = [
  {
    name: "OpenAI",
    logo: "/logo.png",
    url: "https://openai.com/",
  },
  {
    name: "Vercel",
    logo: "/vercel.svg",
    url: "https://vercel.com/",
  },
];

const contributors = [
  {
    name: "DR. ARCELITA J. GASPAR",
    position: "Dean, Institute of Arts and Sciences",
    role: "Project Sponsor",
  },
  {
    name: "JOHN ERWIN B. DINLASAN",
    position: "Dean, Institute of Information Technology and Innovation",
    role: "Project Developer",
  },
  {
    name: "ENGR. JOCELYN CHAN-ENRILE",
    position: "Program Director, Institute of Information Technology and Innovation",
    role: "Systems Expert",
  },
  {
    name: "PROF. KENNETH ROBERT A. HERNANDEZ",
    position: "Program Director, Institute of Business and Accountancy",
    role: "Systems Expert",
  },
  {
    name: "PROF. MICHAEL ANGELO M. MANAYAO",
    position: "Program Director, Institute of Business and Accountancy",
    role: "Systems Expert",
  },
  {
    name: "PROF. PHIL JAN S. PENA",
    position: "Program Director, Institute of Hospitality and Tourism Management",
    role: "Systems Expert",
  },
  {
    name: "DR. CORAZON R. CRUZ",
    position: "Program Director, Institute of Arts and Sciences",
    role: "Systems Expert",
  },
  {
    name: "PROF. JOHN ERICK F. CAUZON",
    position: "Program Director, Institute of Education",
    role: "Systems Expert",
  },
  {
    name: "CHRISTOPHER LLOYD O. MERCADO",
    position: "Intern, Government Internship Program",
    role: "System Designer",
  },
  {
    name: "REINA T. PAYONGAYONG",
    position: "Faculty, Institute of Information Technology and Innovation",
    role: "Consultant",
  },
  {
    name: "JADE MILGRACE E. ENRIQUEZ",
    position: "Administrative Assistant, Institute of Information Technology and Innovation",
    role: "System Tester",
  },
  {
    name: "PAULO RAY M. RAMOS",
    position: "Intern, Government Internship Program",
    role: "Encoder",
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

function getContributorColSpan(role: string) {
  return ["Project Sponsor", "Project Developer"].includes(role)
    ? "col-span-3"
    : "";
}

const sortedContributors = [...contributors].sort(
  (a, b) => (roleOrder[a.role] || 99) - (roleOrder[b.role] || 99)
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
          <Heading level={1} className="text-4xl font-bold text-white drop-shadow-lg">Credits</Heading>
          <span className="mt-2 text-lg text-white/80">Faculty Onboarding System</span>
        </div>
      </div>

      <section>
        <Heading level={2} className="mb-4">Sponsors</Heading>
        <div className="flex flex-wrap gap-6 items-center">
          {sponsors.map((sponsor) => (
            <a
              key={sponsor.name}
              href={sponsor.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-2 hover:scale-105 transition-transform"
            >
              <Image
                src={sponsor.logo}
                alt={sponsor.name}
                width={64}
                height={64}
                className="rounded-lg bg-white p-2 shadow"
              />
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
              className={`flex flex-col items-center gap-4 p-6 ${getContributorColSpan(person.role)}`}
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
              <div className="text-sm text-muted-foreground text-center">{person.position}</div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
} 