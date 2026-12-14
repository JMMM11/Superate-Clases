import { createRoot } from "react-dom/client";
import Figure from "@/components/ui/hairline-keyboard";

export function mountKeyboard(host: HTMLElement) {
  if (host.dataset.mounted) return;
  host.dataset.mounted = "true";
  const root = createRoot(host);
  root.render(<Figure
    theme="light"
    intensity={0.2}
    play={false}
    label="Interactive keyboard illustration"
    style={{ width: "100%" }}
  />);
}
