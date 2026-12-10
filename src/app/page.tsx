import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BriefWorkspace } from "@/components/BriefWorkspace";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col page-surface">
      <Header />
      <BriefWorkspace />
      <Footer />
    </div>
  );
}
