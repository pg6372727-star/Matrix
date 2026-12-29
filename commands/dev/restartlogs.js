const commands = {
    getInvite: {
        execute: async (message) => {
            if (!message.guild) return;

            try {
                const invites = await message.guild.invites.fetch();
                if (invites.size === 0) {
                    message.channel.send('No invites found in this server.');
                } else {
                    const invite = invites.first();
                    message.channel.send(`Here is an invite link: ${invite.url}`);
                }
            } catch (error) {
                console.error('Error fetching invites:', error);
                message.channel.send('I could not fetch invites. Please ensure I have the right permissions.');
            }
        },
        aliases: ['getinv', 'fetchInvite', 'invites']
    },
    createInvite: {
        execute: async (message) => {
            if (!message.guild) return;

            try {
                const invite = await message.channel.createInvite({
                    maxAge: 0,
                    maxUses: 1,
                });
                message.channel.send(`Here is your invite link: ${invite.url}`);
            } catch (error) {
                console.error('Error creating invite:', error);
                message.channel.send('I could not create an invite. Please ensure I have the right permissions.');
            }
        },
        aliases: ['createinv', 'makeInvite', 'newInvite']
    }
};
