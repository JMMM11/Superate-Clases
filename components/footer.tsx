import { createRoot } from "react-dom/client";
import PrismSilkFooter from "@/components/ui/prism-silk-footer";

export function enhanceFooter(host: HTMLElement) {
  const root = createRoot(host);
  root.render(
    <PrismSilkFooter
      silkOnly
      preset="nocturne"
      palette={{
        paperTop: "#2F3273",
        paperLow: "#2F3273",
        glow: "#03588C",
        ink: "#ffffff",
        silk: ["#03588C", "#04B2D9", "#F2B705", "#03588C", "#97BF04"],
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
