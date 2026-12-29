const { MessageEmbed } = require('discord.js'); // Correct import for Embed in v13
const fetch = require('node-fetch');

module.exports = {
    name: 'github',
    aliases: ['gh', 'repo'],
    description: 'Search for a repository on GitHub',
    usage: 'github <query>',
    async run(client, message, args) {
        if (!args.length) {
            return message.reply('<:matrixx_cross:1303862206999298138> | Please provide a search query. Usage: `github <query>`');
        }

        const query = args.join(' ');
        const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=5&sort=stars&order=desc`;

        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`GitHub API returned status ${response.status}`);

            const data = await response.json();
            if (!data.items || data.items.length === 0) {
                return message.reply('<:matrixx_cross:1303862206999298138> | No repositories found.');
            }

            const embed = new MessageEmbed()
                .setTitle('GitHub Search Results')
                .setColor('#4078c0')
                .setFooter(`Requested by ${message.author.tag}`, message.author.displayAvatarURL({ dynamic: true }));

            data.items.forEach((repo, index) => {
                embed.addField(
                    `${index + 1}. ${repo.full_name}`,
                    `[<:820079088193503243:1341804792993022004> Repo Link](${repo.html_url}) | **Likes: ${repo.stargazers_count}** | **Forks: ${repo.forks_count}** | **Language: ${repo.language || 'N/A'}**`
                );
            });

            message.channel.send({ embeds: [embed] });
        } catch (error) {
            console.error('GitHub API Error:', error);
            message.reply('<:matrixx_cross:1303862206999298138> | An error occurred while fetching GitHub data. Please try again later.');
        }
    }
};
