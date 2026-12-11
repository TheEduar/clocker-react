// utils/formatters.js

export const formatDuration = (minutes) => {
  if (minutes === null || minutes === 0) return "0 min";
  if (minutes < 60) {
    const roundedMin = Number(parseFloat(minutes).toFixed(2));
    return `${roundedMin} min`;
  }
  const hours = Math.floor(minutes / 60);

  const remainingMinutes = Number((minutes % 60).toFixed(2));

  if (remainingMinutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remainingMinutes}min`;
};

// Formats a number of seconds as HH:MM:SS.
export const formatClock = (totalSeconds) => {
  const pad = (value) => String(value).padStart(2, "0");
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
};

// Formatear fecha
export const formatDateTime = (dateString) => {
  if (!dateString) return "";

  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "Invalid date";

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
};

export const formatSecondsToTime = (totalSeconds, forceHours = false) => {
  const safeSeconds = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hrs = Math.floor(safeSeconds / 3600);
  const mins = Math.floor((safeSeconds % 3600) / 60);
  const secs = safeSeconds % 60;

  if (hrs > 0 || forceHours) {
    return `${hrs.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${mins.toString().padStart(2, "0")}:${secs
    .toString()
    .padStart(2, "0")}`;
};

export const toInputDateTime = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "";
  const tzOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
};

const NAME_PARTICLES = new Set([
  "de", "del", "la", "las", "los", "y", "e", "da", "das", "do", "dos",
  "di", "della", "van", "von", "san", "santa", "bin", "al", "mac", "mc",
]);

export const shortenName = (fullName) => {
  const tokens = String(fullName || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length <= 1) return tokens.join(" ");

  const units = [];
  let particles = [];
  for (const token of tokens) {
    if (NAME_PARTICLES.has(token.toLowerCase())) {
      particles.push(token);
    } else {
      units.push([...particles, token].join(" "));
      particles = [];
    }
  }
  if (particles.length && units.length) {
    units[units.length - 1] += ` ${particles.join(" ")}`;
  }
  if (units.length === 0) return tokens.join(" ");
  if (units.length <= 2) return units.join(" ");

  return `${units[0]} ${units[units.length - 2]}`;
};


export const formatPermissionName = (name) =>
  String(name || "")
    .replace(/[_-]+/g, " ")
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

export const toIsoDateTime = (localString) => {
  if (!localString) return null;
  const date = new Date(localString);
  if (isNaN(date.getTime())) return null;
  return date.toISOString();
};

