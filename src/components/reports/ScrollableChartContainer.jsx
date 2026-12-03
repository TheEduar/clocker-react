// src/components/reports/ScrollableChartContainer.jsx

const ScrollableChartContainer = ({ children, minWidth }) => (
  <div className="custom-scrollbar mt-6 overflow-x-auto pb-4">
    <div style={{ minWidth: `${minWidth}px` }}>{children}</div>
  </div>
);

export default ScrollableChartContainer;
