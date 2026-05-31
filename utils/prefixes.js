const store = new Map();
const DEFAULT_PREFIX = ",";

function getPrefix(guildId) {
    return store.get(guildId) ?? DEFAULT_PREFIX;
}

function setPrefix(guildId, prefix) {
    store.set(guildId, prefix);
}

function resetPrefix(guildId) {
    store.delete(guildId);
}

module.exports = { DEFAULT_PREFIX, getPrefix, setPrefix, resetPrefix };
