const { MessageEmbed } = require('discord.js');
const { getSettingsar } = require('../models/autorole');

module.exports = (client) => {
  client.on('guildMemberRemove', async (member) => {
    try {
      if (!member?.guild) return;
      const settings = await getSettingsar(member.guild);
      if (!settings?.leaveChannel) return;
      const leaveChannel = member.guild.channels.cache.get(settings.leaveChannel);
      if (!leaveChannel) return;

      const embed = new MessageEmbed()
        .setColor('RED')
        .setTitle('Member Left')
        .setDescription(`**${member.user.tag}** has left the server. 😢`)
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setFooter(`We now have ${member.guild.memberCount} members!`);

      await leaveChannel.send({ embeds: [embed] });
    } catch (error) {
      console.error('[Kaaju] guildMemberRemove handler failed:', error);
    }
  });
};
