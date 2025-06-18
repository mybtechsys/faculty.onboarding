import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const Navbar = () => {
  return (
    <div className=" container mx-auto">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <div className="mr-4 hidden md:flex">
            <Link href="/" className="mr-6 flex items-center space-x-2">
              <span className="font-bold">Faculty Portal</span>
            </Link>
            <nav className="flex items-center space-x-6 text-sm font-medium">
              <Link
                href="/about"
                className="transition-colors hover:text-foreground/80"
              >
                About
              </Link>
              <Link
                href="/contact"
                className="transition-colors hover:text-foreground/80"
              >
                Contact
              </Link>
              <Link
                href="/support"
                className="transition-colors hover:text-foreground/80"
              >
                Support
              </Link>
            </nav>
          </div>
          <div className="flex flex-1 items-center justify-end space-x-2">
            <nav className="flex items-center">
              <Link href="/login" passHref>
                <Button variant="ghost" className="mr-2">
                  Login
                </Button>
              </Link>
              <Link href="/register" passHref>
                <Button>Register</Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>
    </div>
  );
};

export default Navbar;
