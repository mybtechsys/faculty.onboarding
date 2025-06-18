import Features from "./landing-page/Features";
import Footer from "./landing-page/Footer";
import Hero from "./landing-page/Hero";
import Navbar from "./landing-page/Navbar";

export default function Home() {
  return (
    <div>
      <Navbar />
      <Hero />
      <Features />
      <Footer />
    </div>
  );
}
