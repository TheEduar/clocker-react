// src/components/common/SectionTitle.jsx

const SectionTitle = ({ children, className = "", ...props }) => (
  <h2 className={`text-base font-medium text-vgsblack ${className}`} {...props}>
    {children}
  </h2>
);

export default SectionTitle;
