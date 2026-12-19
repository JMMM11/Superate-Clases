import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { House, GraduationCap, BookOpen, Info } from "lucide-react";
import {
  LiquidNavbar,
  type NimbusFx,
} from "@/components/ui/liquid-glass-navbar";

declare const NAV_UTILITIES: string;
const icons = [House, GraduationCap, BookOpen, Info];
const effects: NimbusFx[] = ["glow", "pop", "spin", "wave"];

// Los enlaces del HTML inicial son la única fuente de rutas y traducciones.
export function enhanceNavigation(menu: HTMLElement) {
  const links = Array.from(menu.querySelectorAll("a"));
  if (links.length !== icons.length || menu.dataset.enhanced) return;
  const active = links.findIndex((a) => a.hasAttribute("aria-current"));
  const items = links.map((link, index) => {
    const Icon = icons[index];
    return {
      label: link.textContent!.trim(),
      href: link.getAttribute("href")!,
      icon: <Icon size={18} aria-hidden="true" />,
      fx: effects[index],
    };
  });
  const slot = menu.firstElementChild as HTMLElement;
  const focused = links.indexOf(document.activeElement as HTMLAnchorElement);
  const original = slot.innerHTML;
  const root = createRoot(slot, {
    onUncaughtError: () => {
      slot.innerHTML = original;
      delete menu.dataset.enhanced;
    },
  });
  flushSync(() =>
    root.render(
      <>
        <style>{NAV_UTILITIES}</style>
        <LiquidNavbar
          embedded
          active={active}
          items={items}
          currentType={
            links[active]?.getAttribute("aria-current") === "page"
              ? "page"
              : "location"
          }
          className="select-none touch-manipulation"
          tone={document.body.dataset.page === "home" ? "dark" : "light"}
          compact={false}
        />
      </>,
    ),
  );
  if (focused >= 0)
    slot.querySelectorAll("a")[focused]?.focus({ preventScroll: true });
  menu.dataset.enhanced = "true";
}

// El botón EN/ES usa la misma gota de agua que el menú. Los botones del HTML siguen siendo la fuente.
export function enhanceLanguage(
  group: HTMLElement,
  choose: (code: string) => void,
) {
  const buttons = Array.from(group.querySelectorAll("button"));
  if (buttons.length !== 2 || group.dataset.enhanced) return;
  const active = Math.max(
    0,
    buttons.findIndex((b) => b.getAttribute("aria-pressed") === "true"),
  );
  const codes = buttons.map((b) => b.lang);
  const items = buttons.map((b) => ({
    label: b.textContent!.trim(),
    fx: "none" as NimbusFx,
  }));
  const original = group.innerHTML;
  const root = createRoot(group, {
    onUncaughtError: () => {
      group.innerHTML = original;
      delete group.dataset.enhanced;
    },
  });
  flushSync(() =>
    root.render(
      <LiquidNavbar
        embedded
        defaultActive={active}
        items={items}
        className="select-none touch-manipulation"
        tone={document.body.dataset.page === "home" ? "dark" : "light"}
        compact={false}
        onChange={(i) => choose(codes[i])}
      />,
    ),
  );
  group.dataset.enhanced = "true";
}
