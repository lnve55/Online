const reminders = new Map();

function getReminders(userId) {
    if (!reminders.has(userId)) {
        reminders.set(userId, { timers: [], intervals: [] });
    }
    return reminders.get(userId);
}

function clearReminders(userId) {
    if (!reminders.has(userId)) return 0;
    const { timers, intervals } = reminders.get(userId);
    timers.forEach(t => clearTimeout(t));
    intervals.forEach(i => clearInterval(i));
    const total = timers.length + intervals.length;
    reminders.delete(userId);
    return total;
}

module.exports = { getReminders, clearReminders };
