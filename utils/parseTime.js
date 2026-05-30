function parseTime(str) {
    const match = str.match(/^(\d+)(s|m|h|d)$/i);
    if (!match) return null;
    const value = parseInt(match[1]);
    const unit = match[2].toLowerCase();
    const multipliers = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
    return value * multipliers[unit];
}

function formatTime(str) {
    const match = str.match(/^(\d+)(s|m|h|d)$/i);
    if (!match) return str;
    const value = match[1];
    const unit = match[2].toLowerCase();
    const labels = { s: "second", m: "minute", h: "hour", d: "day" };
    const label = labels[unit];
    return `${value} ${label}${value === "1" ? "" : "s"}`;
}

module.exports = { parseTime, formatTime };
