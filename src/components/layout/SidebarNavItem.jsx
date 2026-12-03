// src/components/layout/SidebarNavItem.jsx
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// One navigation row. In compact mode only the icon shows and the label
// stays available to screen readers and as a tooltip.
const SidebarNavItem = ({ icon, label, active, compact, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-current={active ? "page" : undefined}
    title={compact ? label : undefined}
    className={`flex h-9 w-full cursor-pointer items-center rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vgsdarkblue focus-visible:ring-offset-2 ${
      compact ? "justify-center" : "gap-3 px-3"
    } ${
      active
        ? "bg-vgsdarkblue text-vgswhite"
        : "text-vgsblack/70 hover:bg-vgsgray/20 hover:text-vgsblack"
    }`}
  >
    <FontAwesomeIcon icon={icon} fixedWidth className="shrink-0 text-base" />
    <span className={compact ? "sr-only" : "truncate"}>{label}</span>
  </button>
);

export default SidebarNavItem;
