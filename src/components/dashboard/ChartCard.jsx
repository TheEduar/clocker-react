// src/components/dashboard/ChartCard.jsx
import Card from "../common/Card";

// A chart card: title + optional legend on one line, muted subtitle below.
const ChartCard = ({ title, subtitle, legend, className = "", children }) => (
  <Card className={`min-w-0 overflow-hidden ${className}`}>
    <div className="flex items-center gap-3">
      <h2 className="shrink-0 text-base font-medium text-vgsblack">{title}</h2>
      {legend}
    </div>
    <p className="mt-1 text-sm text-vgsblack/60">{subtitle}</p>
    {children}
  </Card>
);

export default ChartCard;
