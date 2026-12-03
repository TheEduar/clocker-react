// src/components/common/animations/sidebar.js
import { DURATION, EASE_OUT } from "./tokens";

// Desktop rail width in px for each state, matching the w-64 / w-16 utilities.
export const sidebarVariants = {
  expanded: { width: 256 },
  collapsed: { width: 64 },
};

// Shares the 300ms ease-out already used for the sidebar's mobile slide.
export const sidebarTransition = { duration: DURATION.base, ease: EASE_OUT };
