import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import Features from "@/components/landing/Features";
import { Workflow } from "@/components/landing/Workflow";
import { DemoPreview } from "@/components/landing/DemoPreview";
import { Pricing } from "@/components/landing/Pricing";
import { FAQ } from "@/components/landing/FAQ";
import CTA from "@/components/landing/CTA";
import Footer from "@/components/landing/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <Features />
      <Workflow />
      <DemoPreview />
      <Pricing />
      <FAQ />
      <CTA />
      <Footer />
    </>
  );
}