// src/components/common/IconButton.jsx
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// Square, icon-only button. `label` is both the tooltip and the accessible name.
const IconButton = ({
  icon,
  label,
  onClick,
  hoverClassName = "hover:text-vgsblack",
  className = "",
  ...props
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-vgsblack/70 transition-colors duration-150 hover:bg-vgsgray/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vgsdarkblue focus-visible:ring-offset-2 ${hoverClassName} ${className}`}
    {...props}
  >
    <FontAwesomeIcon icon={icon} />
  </button>
);

export default IconButton;
