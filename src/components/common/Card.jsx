// components/common/Card.jsx

const Card = ({ children, className = "" }) => (
  <div
    className={`bg-vgswhite rounded-xl border border-vgsblack/8 shadow-sm p-6 ${className}`}
  >
    {children}
  </div>
);

export default Card;
