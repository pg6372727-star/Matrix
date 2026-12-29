const { MessageEmbed } = require('discord.js');
const { getSettingsar } = require('../../models/autorole');

module.exports = {
    name: 'guildMemberRemove',
    async execute(member) {
        const settings = await getSettingsar(member.guild);
        if (!settings || !settings.leaveChannel) return;

        const leaveChannel = member.guild.channels.cache.get(settings.leaveChannel);
        if (!leaveChannel) return;

        const embed = new MessageEmbed()
            .setColor('RED')
            .setTitle('Member Left')
            .setDescription(`**${member.user.tag}** has left the server. 😢`)
            .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
            .setFooter({ text: `We now have ${member.guild.memberCount} members!` });

        leaveChannel.send({ embeds: [embed] });
    }
};
