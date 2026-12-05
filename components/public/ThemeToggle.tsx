"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor } from "lucide-react";

const subscribe = () => () => {};

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const themes = [
    {
      value: "light",
      label: "Light mode",
      icon: Sun,
    },
    {
      value: "dark",
      label: "Dark mode",
      icon: Moon,
    },
    {
      value: "system",
      label: "System theme",
      icon: Monitor,
    },
  ];

  return (
    <div
      className="orvexa-theme-toggle"
      role="group"
      aria-label="Website appearance"
    >
      {themes.map((item) => {
        const Icon = item.icon;
        const active = mounted && theme === item.value;

        return (
          <button
            key={item.value}
            type="button"
            title={item.label}
            aria-label={item.label}
            aria-pressed={active}
            disabled={!mounted}
            onClick={() => setTheme(item.value)}
            className={`orvexa-theme-button ${
              active ? "active" : ""
            }`}
          >
            <Icon size={17} strokeWidth={1.8} />
          </button>
        );
      })}
    </div>
  );
}