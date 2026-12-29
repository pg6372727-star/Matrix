

const { MessageEmbed, Collection } = require('discord.js');

module.exports = {
    name: 'acronym',
    category: 'fun',
    run: async (client, message, args) => {
        if (args[0] && args[0].toLowerCase() === 'start') {
            await startAcronymGame(client, message);
        } else {
            return message.channel.send('Use `acronym start` to start the game.');
        }
    }
};

async function startAcronymGame(client, message) {
    const alphabet = 'abcdefghijklmnopqrstuvwxyz';
    const lettersLength = Math.floor(Math.random() * 4) + 4; // Random length between 3 and 6
    const letters = Array.from({ length: lettersLength }, () => alphabet[Math.floor(Math.random() * alphabet.length)]);
    const lettersStr = letters.join(', ');

    const embed = new MessageEmbed()
        .setColor(client.color)
        .setTitle('Acronym Game')
        .setDescription(`Create a sentence using these letters: **${lettersStr}**\nYou have 40 seconds!`);

    await message.channel.send({ embeds: [embed] });

    const filter = response => {
        const words = response.content.toLowerCase().split(' ');
        return words.length === letters.length && words.every((word, index) => word[0] === letters[index]);
    };

    const collector = message.channel.createMessageCollector({ filter, time: 40000 });

    const responses = new Collection();

    collector.on('collect', response => {
        if (!responses.has(response.author.id)) {
            responses.set(response.author.id, response.content);
            response.delete();
        }
    });

    collector.on('end', () => {
        if (responses.size === 0) {
            return message.channel.send('No valid responses received.');
        }

        let index = 1;
        const winners = [];
        responses.forEach((content, authorId) => {
            winners.push(`\`${index}.\` ${content}`);
            index++;
        });

        const resultEmbed = new MessageEmbed()
            .setColor(client.color)
            .setTitle('Acronym Game Results')
            .setDescription(winners.join('\n'));

        message.channel.send({ embeds: [resultEmbed] });
    });
}