module.exports = {
  name: 'getinvite',
  aliases: ['getinv', 'fetchinvite', 'invites'],
  category: 'information',
  description: 'Fetch an existing invite or create a new invite.',
  run: async (client, message, args) => {
    if (!message.guild) return message.reply('Use this command inside a server.');
    try {
      if (args[0]?.toLowerCase() === 'create') {
        const invite = await message.channel.createInvite({ maxAge: 0, maxUses: 1 });
        return message.channel.send(`Here is your invite link: ${invite.url}`);
      }
      const invites = await message.guild.invites.fetch();
      if (!invites.size) return message.channel.send('No invites found in this server.');
      const invite = invites.first();
      return message.channel.send(`Here is an invite link: ${invite.url}`);
    } catch (error) {
      console.error('[Kaaju] Invite command failed:', error);
      return message.channel.send('I could not fetch or create an invite. Check my invite permissions.');
    }
  }
};
