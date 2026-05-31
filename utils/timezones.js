const store = new Map();

const COMMON_TIMEZONES = [
    "America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles",
    "America/Phoenix", "America/Anchorage", "America/Toronto", "America/Vancouver",
    "America/Mexico_City", "America/Sao_Paulo", "America/Buenos_Aires",
    "Pacific/Honolulu",
    "Europe/London", "Europe/Paris", "Europe/Berlin", "Europe/Madrid",
    "Europe/Rome", "Europe/Amsterdam", "Europe/Athens", "Europe/Moscow",
    "Europe/Istanbul", "Europe/Warsaw", "Europe/Stockholm",
    "Asia/Dubai", "Asia/Kolkata", "Asia/Dhaka", "Asia/Bangkok",
    "Asia/Singapore", "Asia/Shanghai", "Asia/Tokyo", "Asia/Seoul",
    "Asia/Jakarta", "Asia/Karachi", "Asia/Riyadh",
    "Australia/Sydney", "Australia/Melbourne", "Australia/Brisbane",
    "Australia/Adelaide", "Australia/Perth",
    "Pacific/Auckland", "Pacific/Fiji",
    "Africa/Cairo", "Africa/Lagos", "Africa/Johannesburg",
    "UTC"
];

function isValidTimezone(tz) {
    try {
        Intl.DateTimeFormat(undefined, { timeZone: tz });
        return true;
    } catch {
        return false;
    }
}

function setTimezone(userId, tz) {
    store.set(userId, tz);
}

function getTimezone(userId) {
    return store.get(userId) || "UTC";
}

function clearTimezone(userId) {
    store.delete(userId);
}

function formatInTimezone(timestampMs, tz) {
    try {
        return new Intl.DateTimeFormat("en-US", {
            timeZone: tz,
            dateStyle: "medium",
            timeStyle: "short"
        }).format(new Date(timestampMs));
    } catch {
        return new Date(timestampMs).toUTCString();
    }
}

function suggestTimezones(query) {
    const q = query.toLowerCase();
    return COMMON_TIMEZONES
        .filter(tz => tz.toLowerCase().includes(q))
        .slice(0, 25);
}

module.exports = { COMMON_TIMEZONES, isValidTimezone, setTimezone, getTimezone, clearTimezone, formatInTimezone, suggestTimezones };
