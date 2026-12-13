import { createRoot } from "react-dom/client";
import PrismSilkFooter from "@/components/ui/prism-silk-footer";

export function enhanceFooter(host: HTMLElement) {
  const root = createRoot(host);
  root.render(
    <PrismSilkFooter
      silkOnly
      preset="nocturne"
      palette={{
        paperTop: "#092d4b",
        paperLow: "#06385d",
        glow: "#07548e",
        ink: "#ffffff",
        silk: ["#07548e", "#00adce", "#93d9f4", "#12689c", "#bafa47"],
        dark: true,
      }}
      height="100%"
      stageMinHeight="100%"
      speed={0.55}
      grain={0.28}
      maxDpr={1}
      seed={3}
      fontFamily="Inter, sans-serif"
    />,
  );
}
