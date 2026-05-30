const { AutoModerationActionType, AutoModerationRuleTriggerType } = require("discord.js");

module.exports = {
    name: "guildCreate",

    async execute(guild) {
        try {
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
};

