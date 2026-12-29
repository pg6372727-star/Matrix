



const { MessageEmbed } = require('discord.js');
const fetch = require('node-fetch');

module.exports = {
    name: 'anime',
    category: 'fun',
    run: async (client, message, args) => {
        if (!args.length) {
            return message.channel.send('Please provide an anime query.');
        }

        const query = args.join(' ');
        await searchAnime(client, message, query);
    }
};

async function searchAnime(client, message, query) {
    const url = `https://kitsu.io/api/edge/anime?filter[text]=${encodeURIComponent(query)}`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch results');
        const data = await response.json();

        if (!data.data || data.data.length === 0) {
            return message.channel.send('No results found.');
        }

        const anime = data.data[0].attributes; // Take the top result

        // Send image first
        const imageEmbed = new MessageEmbed()
            .setColor(client.color)
            .setTitle(anime.titles.en || anime.titles.en_jp || anime.canonicalTitle)
            .setURL(`https://kitsu.io/anime/${data.data[0].id}`)
            .setImage(anime.posterImage.original)
            .setFooter('Fetching details...');

        await message.channel.send({ embeds: [imageEmbed] });

        // Send detailed embed
        const detailsEmbed = new MessageEmbed()
            .setColor(client.color)
            .setTitle(anime.titles.en || anime.titles.en_jp || anime.canonicalTitle)
            .setURL(`https://kitsu.io/anime/${data.data[0].id}`)
            .setDescription(anime.synopsis)
            .setThumbnail(anime.posterImage.small)
            .setImage(anime.coverImage ? anime.coverImage.original : anime.posterImage.original)
            .addFields(
                { name: 'Type', value: capitalize(anime.showType), inline: true },
                { name: 'Episodes', value: anime.episodeCount ? anime.episodeCount.toString() : 'N/A', inline: true },
                { name: 'Status', value: capitalize(anime.status), inline: true },
                { name: 'Start Date', value: formatDate(anime.startDate), inline: true },
                { name: 'End Date', value: anime.endDate ? formatDate(anime.endDate) : 'N/A', inline: true },
                { name: 'Average Rating', value: anime.averageRating ? `${anime.averageRating}%` : 'N/A', inline: true },
                { name: 'Age Rating', value: anime.ageRating || 'N/A', inline: true },
                { name: 'Age Rating Guide', value: anime.ageRatingGuide || 'N/A', inline: true },
                { name: 'Popularity Rank', value: anime.popularityRank ? `#${anime.popularityRank}` : 'N/A', inline: true },
                { name: 'Rating Rank', value: anime.ratingRank ? `#${anime.ratingRank}` : 'N/A', inline: true },
                { name: 'Total Favorites', value: anime.favoritesCount ? anime.favoritesCount.toString() : 'N/A', inline: true }
            )
            .setTimestamp()
            .setFooter('Developed by Love Development', client.user.avatarURL());

        await message.channel.send({ embeds: [detailsEmbed] });

    } catch (error) {
        console.error(error);
        const embed = new MessageEmbed()
            .setColor(client.color)
            .setDescription('An error occurred while searching. Please try again later.');
        return message.channel.send({ embeds: [embed] });
    }
}

// Helper functions
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}