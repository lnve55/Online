module.exports = {
    name: "interactionCreate",

    async execute(interaction) {
        if (interaction.isChatInputCommand()) {
            const command = interaction.client.commands.get(interaction.commandName);
            if (!command) return;

            try {
                await command.execute(interaction);
            } catch (err) {
                console.error(err);
                const msg = { content: "There was an error running that command.", ephemeral: true };
                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp(msg).catch(() => {});
                } else {
                    await interaction.reply(msg).catch(() => {});
                }
            }
            return;
        }

        if (interaction.isButton()) {
            if (interaction.customId.startsWith("interface_")) {
                const command = interaction.client.commands.get("interface");
                if (command?.handleButton) {
                    try {
                        await command.handleButton(interaction);
                    } catch (err) {
                        console.error(err);
                        await interaction.reply({ content: "Something went wrong.", ephemeral: true }).catch(() => {});
                    }
                }
            }
            return;
        }

        if (interaction.isModalSubmit()) {
            if (interaction.customId.startsWith("interface_modal_")) {
                const command = interaction.client.commands.get("interface");
                if (command?.handleModal) {
                    try {
                        await command.handleModal(interaction);
                    } catch (err) {
                        console.error(err);
                        await interaction.reply({ content: "Something went wrong.", ephemeral: true }).catch(() => {});
                    }
                }
            }
            return;
        }
    }
};
