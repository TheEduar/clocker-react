// src/components/layout/TopBar.jsx
import { faBars } from "@fortawesome/free-solid-svg-icons";
import IconButton from "../common/IconButton";
import NotificationBell from "./NotificationBell";

// Page title plus the notification bell; holds the menu button on mobile.
const TopBar = ({ title, onMenuClick }) => (
  <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-vgsblack/[0.08] bg-vgswhite px-4 sm:px-6 lg:px-8">
    <div className="flex min-w-0 items-center gap-3">
      <IconButton
        icon={faBars}
        label="Open menu"
        onClick={onMenuClick}
        className="lg:hidden"
      />
      <h1 className="truncate text-lg font-medium text-vgsblack">{title}</h1>
    </div>
    <NotificationBell />
  </header>
);

export default TopBar;
