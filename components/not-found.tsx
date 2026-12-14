import { createRoot } from "react-dom/client";
import SecurityKey from "@/components/ui/security-key";
import "react-isokit/styles.css";
import "./security-key.css";

export function mountNotFound(host: HTMLElement) {
  createRoot(host).render(<SecurityKey />);
}
