

const { MessageEmbed } = require('discord.js');
const fetch = require('node-fetch');

module.exports = {
    name: 'image',
    category: 'fun',
    run: async (client, message, args) => {
        if (!message.channel.nsfw) {
            return message.channel.send('This command can only be used in NSFW channels.');
        }

        if (!args.length) {
            return message.channel.send('Please provide an image query.');
        }

        const query = args.join(' ');
        await searchImage(client, message, query);
    }
};

async function searchImage(client, message, query) {
    const apiKey = 'AIzaSyCfhA6W5Rb8QpDrnSGadYRobXPaYJbgn24';
    const searchEngineId = '54f6c68e7fcc744f1';
    const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${searchEngineId}&searchType=image&q=${encodeURIComponent(query)}`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch results');
        const data = await response.json();

        if (!data.items || data.items.length === 0) {
            return message.channel.send('No results found.');
        }

        const result = data.items[0]; // Take the top result

        const embed = new MessageEmbed()
            .setColor(client.color)
            .setImage(result.link);

        return message.channel.send({ embeds: [embed] });

    } catch (error) {
        console.error(error);
        let errorMessage = 'An error occurred while searching.';
        if (error.message.includes('Failed to fetch results')) {
            errorMessage = 'Failed to fetch results. Please try again later.';
        }
        const embed = new MessageEmbed()
            .setColor(client.color)
            .setDescription(errorMessage);
        return message.channel.send({ embeds: [embed] });
    }
}