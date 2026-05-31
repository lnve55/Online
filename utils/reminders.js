const store = new Map();

const MAX_REMINDERS = 10;

function getEntry(userId) {
    if (!store.has(userId)) {
        store.set(userId, { timers: [], intervals: [] });
    }
    return store.get(userId);
}

function countReminders(userId) {
    const entry = store.get(userId);
    if (!entry) return 0;
    return entry.timers.length + entry.intervals.length;
}

function addTimer(userId, { id, message, fireAt, timerId }) {
    const entry = getEntry(userId);
    entry.timers.push({ id, message, fireAt, timerId });
}

function addInterval(userId, { id, message, intervalMs, startedAt, intervalId }) {
    const entry = getEntry(userId);
    entry.intervals.push({ id, message, intervalMs, startedAt, intervalId });
}

function removeTimer(userId, id) {
    if (!store.has(userId)) return;
    const entry = store.get(userId);
    entry.timers = entry.timers.filter(t => t.id !== id);
}

function getReminders(userId) {
    return store.get(userId) || { timers: [], intervals: [] };
}

function clearReminders(userId) {
    if (!store.has(userId)) return 0;
    const { timers, intervals } = store.get(userId);
    timers.forEach(t => clearTimeout(t.timerId));
    intervals.forEach(i => clearInterval(i.intervalId));
    const total = timers.length + intervals.length;
    store.delete(userId);
    return total;
}

function clearSingleById(userId, kind, id) {
    if (!store.has(userId)) return null;
    const entry = store.get(userId);

    if (kind === "timer") {
        const target = entry.timers.find(t => t.id === id);
        if (!target) return null;
        clearTimeout(target.timerId);
        entry.timers = entry.timers.filter(t => t.id !== id);
        return target;
    } else {
        const target = entry.intervals.find(iv => iv.id === id);
        if (!target) return null;
        clearInterval(target.intervalId);
        entry.intervals = entry.intervals.filter(iv => iv.id !== id);
        return target;
    }
}

module.exports = { MAX_REMINDERS, countReminders, addTimer, addInterval, removeTimer, getReminders, clearReminders, clearSingleById };
