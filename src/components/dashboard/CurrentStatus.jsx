// src/components/dashboard/CurrentStatus.jsx
import { getStatusConfig, isLiveStatus } from "../layout/statusConfig";
import { useElapsedTime } from "../../hooks/useElapsedTime";
import StatusIcon from "../common/StatusIcon";
import LiveDot from "../common/LiveDot";

const CLOCK_FORMAT = { hour: "2-digit", minute: "2-digit", second: "2-digit" };

const Metric = ({ label, children, ...props }) => (
  <div>
    <dt className="text-sm text-vgsblack/60">{label}</dt>
    <dd
      className="mt-1 text-2xl font-medium tabular-nums text-vgsblack"
      {...props}
    >
      {children}
    </dd>
  </div>
);

const CurrentStatus = ({ status, lastUpdate }) => {
  const config = getStatusConfig(status);
  const elapsed = useElapsedTime(lastUpdate);

  return (
    <section
      aria-label="Current status"
      className="flex flex-wrap items-center gap-x-8 gap-y-6"
    >
      <div className="flex items-center gap-4">
        <StatusIcon status={status} size="md" />
        <div>
          <p className="text-xl font-semibold text-vgsblack">{config.label}</p>
          <p className="text-sm text-vgsblack/60">{config.description}</p>
        </div>
      </div>

      {lastUpdate && (
        <dl className="ml-auto flex gap-10">
          <Metric
            label={
              <span className="inline-flex items-center gap-2">
                <LiveDot status={status} live={isLiveStatus(status)} />
                Time in status
              </span>
            }
            role="timer"
          >
            {elapsed}
          </Metric>
          <Metric label="Last change">
            {new Date(lastUpdate).toLocaleTimeString([], CLOCK_FORMAT)}
          </Metric>
        </dl>
      )}
    </section>
  );
};

export default CurrentStatus;
