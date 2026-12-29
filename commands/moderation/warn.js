const { Message, Client, MessageEmbed } = require('discord.js');
const fs = require('fs');
const path = require('path');
const warningsFile = path.join(__dirname, './warnings.json');

let warnedUsers = {};

// Load warnings from file
if (fs.existsSync(warningsFile)) {
    warnedUsers = JSON.parse(fs.readFileSync(warningsFile, 'utf8'));
}

// Define bot owner IDs (immune from warnings)
const botOwners = ["1125130243045326949", "1291126175971938421"];

module.exports = {
    name: 'warn',
    aliases: ['addwarn', 'warning'],
    category: 'mod',
    premium: false,

    /**
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */
    run: async (client, message, args) => {
        if (!message.member.permissions.has('MODERATE_MEMBERS')) {
            return message.channel.send({
                embeds: [new MessageEmbed()
                    .setColor(client.color)
                    .setDescription(`<:matrixx_cross:1303862206999298138> | You need \`Timeout Members\` permission.`)]
            });
        }

        if (!message.guild.me.permissions.has('MODERATE_MEMBERS')) {
            return message.channel.send({
                embeds: [new MessageEmbed()
                    .setColor(client.color)
                    .setDescription(`<:matrixx_cross:1303862206999298138> | I need \`Timeout Members\` permission.`)]
            });
        }

        let user = await getUserFromMention(message, args[0]);
        if (!user) {
            try {
                user = await client.users.fetch(args[0]);
            } catch (error) {
                return message.channel.send({
                    embeds: [new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`<:matrixx_cross:1303862206999298138> | Invalid user ID or mention.`)]
                });
            }
        }

        const targetMember = await message.guild.members.fetch(user.id).catch(() => null);
        if (!targetMember) return message.channel.send({
            embeds: [new MessageEmbed()
                .setColor(client.color)
                .setDescription(`<:matrixx_cross:1303862206999298138> | This user is not in the server.`)]
        });

        // Prevent bot owners from being warned
        if (botOwners.includes(user.id)) {
            return message.channel.send({
                embeds: [new MessageEmbed()
                    .setColor(client.color)
                    .setDescription(`<:matrixx_cross:1303862206999298138> | I can't warn my owner.`)]
            });
        }

        // Role hierarchy check
        if (message.member.roles.highest.position <= targetMember.roles.highest.position && message.author.id !== message.guild.ownerId) {
            return message.channel.send({
                embeds: [new MessageEmbed()
                    .setColor(client.color)
                    .setDescription(`<:matrixx_cross:1303862206999298138> | You must have a higher role than the person you're warning.`)]
            });
        }

        if (user.id === client.user.id || user.id === message.guild.ownerId) return message.channel.send({
            embeds: [new MessageEmbed()
                .setColor(client.color)
                .setDescription(`<:matrixx_cross:1303862206999298138> | You cannot warn this user.`)]
        });

        let reason = args.slice(1).join(' ') || 'No reason provided.';
        reason = `${message.author.tag} (${message.author.id}) | ` + reason;

        // Initialize warnings for the user if not present
        if (!warnedUsers[user.id]) {
            warnedUsers[user.id] = [];
        }

        // Add warning
        warnedUsers[user.id].push({
            reason: reason,
            warnedBy: message.author.tag,
            date: Date.now()
        });

        // Save warnings to file
        saveWarnings();

        const warnings = warnedUsers[user.id].length;

        const warnEmbed = new MessageEmbed()
            .setAuthor(message.author.tag, message.author.displayAvatarURL({ dynamic: true }))
            .setDescription(`**Warning issued to ${user.tag}**\nReason: \`${reason}\`\nIssued by: ${message.author.tag}`)
            .setColor(client.color)
            .setThumbnail(message.author.displayAvatarURL({ dynamic: true }));

        await message.channel.send({ embeds: [warnEmbed] });

        try {
            await user.send({
                embeds: [new MessageEmbed()
                    .setTitle(`You have been warned in ${message.guild.name}`)
                    .setDescription(`**Reason:** \`${reason}\`\n**Issued by:** ${message.author.tag}`)
                    .setColor(client.color)
                    .setThumbnail(message.author.displayAvatarURL({ dynamic: true })) ]
            });
        } catch (err) {
            console.error(`Could not send DM to ${user.tag}.`);
        }

        // Apply timeouts on 3rd and 5th warnings
        if (warnings === 3) {
            await applyTimeout(targetMember, message, 5, '3 warnings reached');
        } else if (warnings === 5) {
            await applyTimeout(targetMember, message, 10, '5 warnings reached');
        }

        const successEmbed = new MessageEmbed()
            .setDescription(`<:matrixx_tick:1303862364956921899> | Successfully warned **${user.tag}**.`)
            .setColor(client.color);

        message.channel.send({ embeds: [successEmbed] });

        // Reset warnings after 5 minutes
        setTimeout(() => {
            if (warnedUsers[user.id]) {
                delete warnedUsers[user.id];
                saveWarnings();
            }
        }, 5 * 60 * 1000);
    }
};

// Function to apply timeout
async function applyTimeout(member, message, minutes, reason) {
    if (!member.moderatable) {
        return message.channel.send({
            embeds: [new MessageEmbed()
                .setColor('RED')
                .setDescription(`<:matrixx_cross:1303862206999298138> | I cannot timeout **${member.user.tag}** due to role hierarchy.`)]
        });
    }

    await member.timeout(minutes * 60 * 1000, reason).catch(() => null);

    const timeoutEmbed = new MessageEmbed()
        .setColor('RED')
        .setDescription(`<a:gears:1311940359974031371> | **${member.user.tag}** has been timed out for **${minutes} minutes** due to **${reason}**.`);

    message.channel.send({ embeds: [timeoutEmbed] });
}

// Helper function to get user from mention or ID
function getUserFromMention(message, mention) {
    if (!mention) return null;
    const matches = mention.match(/^<@!?(\d+)>$/);
    if (!matches) return null;
    return message.client.users.fetch(matches[1]);
}

// Save warnings to file
function saveWarnings() {
    fs.writeFileSync(warningsFile, JSON.stringify(warnedUsers, null, 2), 'utf8');
}
