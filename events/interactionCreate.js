module.exports = {
    name: "interactionCreate",

    async execute(interaction) {
        if (interaction.isAutocomplete()) {
            const command = interaction.client.commands.get(interaction.commandName);
            if (command?.handleAutocomplete) {
                await command.handleAutocomplete(interaction).catch(console.error);
            }
            return;
        }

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
            if (interaction.customId.startsWith("remind_")) {
                const command = interaction.client.commands.get("remind");
                if (command?.handleButton) {
                    try {
                        await command.handleButton(interaction);
                    } catch (err) {
                        console.error(err);
                        await interaction.reply({ content: "Something went wrong.", ephemeral: true }).catch(() => {});
                    }
                }
                return;
            }

            if (interaction.customId.startsWith("poll_")) {
                const command = interaction.client.commands.get("poll");
                if (command?.handleButton) {
                    try {
                        await command.handleButton(interaction);
                    } catch (err) {
                        console.error(err);
                        await interaction.reply({ content: "Something went wrong with the poll.", ephemeral: true }).catch(() => {});
                    }
                }
                return;
            }
        }

        if (interaction.isStringSelectMenu()) {
            if (interaction.customId === "remind_cancel_select") {
                const command = interaction.client.commands.get("remind");
                if (command?.handleSelect) {
                    try {
                        await command.handleSelect(interaction);
                    } catch (err) {
                        console.error(err);
                        await interaction.reply({ content: "Something went wrong.", ephemeral: true }).catch(() => {});
                    }
                }
                return;
            }
        }

        if (interaction.isModalSubmit() && interaction.customId.startsWith("remind_modal_")) {
            const command = interaction.client.commands.get("remind");
            if (command?.handleModal) {
                try {
                    await command.handleModal(interaction);
                } catch (err) {
                    console.error(err);
                    await interaction.reply({ content: "Something went wrong.", ephemeral: true }).catch(() => {});
                }
            }
            return;
        }
    }
};
