

const { MessageEmbed, MessageActionRow, MessageSelectMenu } = require('discord.js');
const fetch = require('node-fetch');

module.exports = {
    name: 'animeimage',
    category: 'fun',
    run: async (client, message, args) => {
        if (!args.length) {
            return message.channel.send('Please provide a subcommand (anime/character) and an anime query.');
        }

        const subcommand = args.shift().toLowerCase();
        const query = args.join(' ');

        if (!query) {
            return message.channel.send('Please provide an anime query.');
        }

        if (subcommand === 'anime') {
            await searchAnimeImage(client, message, query);
        } else if (subcommand === 'character') {
            await searchCharacterImage(client, message, query);
        } else {
            return message.channel.send('Invalid subcommand. Use `anime` or `character`.');
        }
    }
};

async function searchAnimeImage(client, message, query) {
    const url = `https://kitsu.io/api/edge/anime?filter[text]=${encodeURIComponent(query)}`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch results');
        const data = await response.json();

        if (!data.data || data.data.length === 0) {
            return message.channel.send('No results found.');
        }

        const options = data.data.map((anime, index) => ({
            label: anime.attributes.titles.en || anime.attributes.titles.en_jp || anime.attributes.canonicalTitle,
            description: anime.attributes.synopsis ? anime.attributes.synopsis.slice(0, 100) : 'No description',
            value: String(index)
        }));

        const row = new MessageActionRow().addComponents(
            new MessageSelectMenu()
                .setCustomId('select-anime')
                .setPlaceholder('Select an anime')
                .addOptions(options)
        );

        await message.channel.send({ content: 'Select an anime:', components: [row] });

        const filter = (interaction) => interaction.customId === 'select-anime' && interaction.user.id === message.author.id;
        const collector = message.channel.createMessageComponentCollector({ filter, time: 60000 });

        collector.on('collect', async (interaction) => {
            const selectedAnime = data.data[parseInt(interaction.values[0])].attributes;

            const imageEmbed = new MessageEmbed()
                .setColor(client.color)
                .setTitle(selectedAnime.titles.en || selectedAnime.titles.en_jp || selectedAnime.canonicalTitle)
                .setURL(`https://kitsu.io/anime/${data.data[parseInt(interaction.values[0])].id}`)
                .setImage(selectedAnime.posterImage.original)
                .setFooter('Love Development ', client.user.avatarURL());

            await interaction.update({ embeds: [imageEmbed], components: [] });
        });

    } catch (error) {
        console.error(error);
        const embed = new MessageEmbed()
            .setColor(client.color)
            .setDescription('An error occurred while searching. Please try again later.');
        return message.channel.send({ embeds: [embed] });
    }
}

async function searchCharacterImage(client, message, query) {
    const url = `https://kitsu.io/api/edge/characters?filter[name]=${encodeURIComponent(query)}`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch results');
        const data = await response.json();

        if (!data.data || data.data.length === 0) {
            return message.channel.send('No results found.');
        }

        const options = data.data.map((character, index) => ({
            label: character.attributes.name,
            description: character.attributes.description ? character.attributes.description.slice(0, 100) : 'No description',
            value: String(index)
        }));

        const row = new MessageActionRow().addComponents(
            new MessageSelectMenu()
                .setCustomId('select-character')
                .setPlaceholder('Select a character')
                .addOptions(options)
        );

        await message.channel.send({ content: 'Select a character:', components: [row] });

        const filter = (interaction) => interaction.customId === 'select-character' && interaction.user.id === message.author.id;
        const collector = message.channel.createMessageComponentCollector({ filter, time: 60000 });

        collector.on('collect', async (interaction) => {
            const selectedCharacter = data.data[parseInt(interaction.values[0])].attributes;

            const imageEmbed = new MessageEmbed()
                .setColor(client.color)
                .setTitle(selectedCharacter.name)
                .setURL(`https://kitsu.io/characters/${data.data[parseInt(interaction.values[0])].id}`)
                .setImage(selectedCharacter.image ? selectedCharacter.image.original : 'https://via.placeholder.com/300x450.png?text=No+Image')
                .setFooter('Love Development ', client.user.avatarURL());

            await interaction.update({ embeds: [imageEmbed], components: [] });
        });

    } catch (error) {
        console.error(error);
        const embed = new MessageEmbed()
            .setColor(client.color)
            .setDescription('An error occurred while searching. Please try again later.');
        return message.channel.send({ embeds: [embed] });
    }
}