import { Header } from "@/components/header";
import { HeroSection } from "@/components/sections/hero-section";
import { ShivbhojanSection } from "@/components/sections/shivbhojan-section";
import { MapSection } from "@/components/sections/map-section";
import { FooterSection } from "@/components/sections/footer-section";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <Header />
      <HeroSection />
      <ShivbhojanSection />
      <MapSection />
      <FooterSection />
    </main>
  );
}
