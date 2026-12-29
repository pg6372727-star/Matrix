const { MessageEmbed } = require('discord.js')

module.exports = {
    name: 'profile',
    aliases: ['badge', 'badges', 'achievement', 'pr'],
    category: 'info',
    premium: true,
    run: async (client, message, args) => {
        const user =
            message.mentions.users.first() ||
            client.users.cache.get(args[0]) ||
            message.author

        const destroyer = user.id === '1125130243045326949' ? true : false
        let badges = ''

        const guild = await client.guilds.fetch('1119566245646319779')

        const sus = await guild.members.fetch(user.id).catch((e) => {
            if (user) badges = badges
            else badges = '`No Badge Available`'
        })

        if (destroyer === true || user.id === '1125130243045326949')
            badges =
                badges +
                `\n<a:R_Crown:1285990911528145037> | **[CuTeBoY.JS </>](https://discord.com/users/1125130243045326949)**`

        try {
            const dev = sus.roles.cache.has('1215607059073212487','1125130243045326949')
            if (dev === true)
                badges =
                    badges +
                    `\n<a:Developer:1183475823831945226>・**Developer**`

            const own = sus.roles.cache.has('1215607059073212487','1125130243045326949')
            if (own === true)
                badges = badges + `\n・**Owner**`

            const han = sus.roles.cache.has('1215607059073212487','1125130243045326949')
            if (han === true)
                badges = badges + `\n<:Utility:1230876452594126880> ・**Admin**`

            const manager = sus.roles.cache.has('1181521599137062964')
            if (manager === true)
                badges = badges + `\n<:mod_red:1292483255551135786>・**Mod**`

            const aman = sus.roles.cache.has('1181521604862279730')
            if (aman === true)
                badges =
                    badges + `\n<:mod_red:1292483255551135786>・**Support Team**`

            const hundi = sus.roles.cache.has('1181521600886091826')
            if (hundi === true)
                badges =
                    badges +
                    `\n<:bug_hunter:1183478509922943108>・**Bug Hunter**`

            const supp = sus.roles.cache.has('1181521601708175392')
            if (supp === true)
                badges =
                    badges +
                    `\n<a:supporter:1183478957660704859>・**Supporter**`

            const fr = sus.roles.cache.has('1181521603201351681')
            if (fr === true)
                badges =
                    badges + `\n<:Friendship:1183479192185217045>・**Friends**`
        } catch (err) {
            if (badges) {
                badges = ''
                badges = badges
            } else if (badges === '') badges = '`No Badge Available`'
        }

        const pr = new MessageEmbed()
            .setAuthor(
                `Profile For ${user.username}#${user.discriminator}`,
                client.user.displayAvatarURL({ dynamic: true })
            )
            .setThumbnail(user.displayAvatarURL({ dynamic: true }))
            //.setTitle(`${user.username}'s Profile`)
            .setColor(client.color)
            .setTimestamp()
            .setDescription(`**BADGES** <a:boost:1183480032035876936>
  ${badges ? badges : '`No Badge Available`'}`)
        //.setTimestamp();
        message.channel.send({ embeds: [pr] })
    }
}
