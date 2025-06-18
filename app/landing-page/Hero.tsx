import { Link } from "@/components/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import React from "react";

const Hero = () => {
  return (
    <div className=" container mx-auto">
      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="container px-4 md:px-6">
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-12">
            <div className="space-y-4">
              <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                Faculty Onboarding Portal
              </h1>
              <p className="max-w-[600px] text-gray-500 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Streamline your onboarding process with our comprehensive
                faculty portal. Manage your profile, access resources, and
                connect with your department.
              </p>
              <div className="flex flex-col gap-2 min-[400px]:flex-row">
                <Link href="/register" passHref>
                  <Button className="flex gap-1">
                    Get Started <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/login" passHref>
                  <Button variant="outline">Login to Dashboard</Button>
                </Link>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <img
                src="/placeholder.svg?height=400&width=400"
                alt="Faculty Dashboard Preview"
                className="aspect-video overflow-hidden rounded-xl object-cover object-center"
                height="400"
                width="400"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Hero;
