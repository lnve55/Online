const { ActivityType, AutoModerationActionType, AutoModerationRuleTriggerType } = require("discord.js");

async function ensureAutoMod(guild) {
    try {
        const existing = await guild.autoModerationRules.fetch();
        const alreadySet = existing.some(r => r.creatorId === guild.client.user.id);
        if (alreadySet) return;

        await guild.autoModerationRules.create({
            name: "Spam Protection",
            enabled: true,
            eventType: 1,
            triggerType: AutoModerationRuleTriggerType.MentionSpam,
            triggerMetadata: { mentionTotalLimit: 5 },
            actions: [{ type: AutoModerationActionType.BlockMessage }]
        });
        console.log(`[AutoMod] Created spam protection rule in ${guild.name}`);
    } catch (err) {
        console.error(`[AutoMod] Could not create rule in ${guild.name}:`, err.message);
    }
}

module.exports = {
    name: "ready",
    once: true,

    async execute(client) {
        console.log(`${client.user.tag} is online!`);

        client.user.setPresence({
            activities: [
                {
                    name: "Streaming in Unknown",
                    type: ActivityType.Streaming,
                    url: "https://www.twitch.tv/unknown"
                }
            ],
            status: "online"
        });

        for (const guild of client.guilds.cache.values()) {
            await ensureAutoMod(guild);
        }
    }
};
