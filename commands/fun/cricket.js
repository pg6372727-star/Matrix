const { MessageEmbed } = require('discord.js');
const fetch = require('node-fetch');

const apiKey = 'bcd8f9fa-2dd9-4a48-bed8-54b295be08f0';
const baseUrl = 'https://api.cricapi.com/v1';
const matchesPerPage = 5;

module.exports = {
    name: 'cricket',
    category: 'fun',
    run: async (client, message, args) => {
        if (args.length === 0) {
            return message.channel.send('Please provide a subcommand: live or detailed <team names>.');
        }

        const subCommand = args[0].toLowerCase();

        if (subCommand === 'live') {
            await displayLiveOrUpcomingMatches(client, message);
        } else if (subCommand === 'detailed') {
            const teamNames = args.slice(1).join(' ');
            if (!teamNames) {
                return message.channel.send('Please provide the team names for the detailed command.');
            }
            await displayMatchDetails(client, message, teamNames);
        } else {
            return message.channel.send('Unknown subcommand. Please use live or detailed <team names>.');
        }
    }
};

async function displayLiveOrUpcomingMatches(client, message) {
    const liveUrl = `${baseUrl}/matches?apikey=${apiKey}&offset=0`;
    const upcomingUrl = `${baseUrl}/matches/upcoming?apikey=${apiKey}&offset=0`;

    try {
        const liveMatches = await fetchFromOffset(liveUrl);
        const upcomingMatches = await fetchFromOffset(upcomingUrl);

        let matches = liveMatches.concat(upcomingMatches).slice(0, matchesPerPage);

        if (!matches || matches.length === 0) {
            return message.channel.send('No live or upcoming matches found.');
        }

        const matchesDescription = matches.map(match => {
            if (match.teamInfo && match.teamInfo.length >= 2) {
                const team1 = match.teamInfo[0];
                const team2 = match.teamInfo[1];
                const startTime = new Date(match.startTime);
                const currentTime = new Date();
                const isLive = startTime <= currentTime;
                const timeDiff = isLive ? 'Live' : timeUntil(startTime, currentTime);
                const matchDetails = [
                    `${team1.name} vs ${team2.name}`,
                    `Match Status: ${match.status || 'Unknown'}`,
                    `Score: ${match.score || 'N/A'}`,
                    `Venue: ${match.venue || 'N/A'}`,
                    `Start Time: ${startTime.toLocaleString()}`,
                    `Match Time: ${timeDiff}`
                ].join('\n');
                return matchDetails;
            } else {
                console.error('Invalid match data:', match);
                return 'Unknown match';
            }
        }).join('\n\n');

        const embed = new MessageEmbed()
            .setColor(client.color)
            .setTitle('Top 5 Live or Upcoming Cricket Matches')
            .setDescription(matchesDescription);

        return message.channel.send({ embeds: [embed] });

    } catch (error) {
        console.error('Error fetching matches:', error);
        const embed = new MessageEmbed()
            .setColor(client.color)
            .setDescription('An error occurred while fetching matches.');
        return message.channel.send({ embeds: [embed] });
    }
}

async function displayMatchDetails(client, message, teamNames) {
    const url = `${baseUrl}/matches?apikey=${apiKey}&offset=0`;

    try {
        const liveMatches = await fetchFromOffset(url);

        const match = liveMatches.find(match =>
            match.teamInfo && match.teamInfo.length >= 2 &&
            teamNames.split(' ').every(name => 
                match.teamInfo.some(team => 
                    team.name.toLowerCase().includes(name.toLowerCase())
                )
            )
        );

        if (!match) {
            return message.channel.send('No match found with the provided team names.');
        }

        const matchDetailUrl = `${baseUrl}/match/${match.id}?apikey=${apiKey}`;
        const matchDetailResponse = await fetch(matchDetailUrl);
        const matchDetail = await matchDetailResponse.json();

        const team1Score = matchDetail.team1Score || 'N/A';
        const team2Score = matchDetail.team2Score || 'N/A';
        const details = matchDetail.details || 'No additional details available';
        const venue = matchDetail.venue || 'N/A';
        const startTime = new Date(matchDetail.startTime).toLocaleString() || 'N/A';
        const umpires = matchDetail.umpires || 'N/A';
        const referee = matchDetail.referee || 'N/A';

        const embed = new MessageEmbed()
            .setColor(client.color)
            .setTitle(`${match.teamInfo[0].name} vs ${match.teamInfo[1].name}`)
            .setDescription(`Match Status: ${match.status}`)
            .addField('Score', `${team1Score} - ${team2Score}`)
            .addField('Venue', venue)
            .addField('Start Time', startTime)
            .addField('Details', details)
            .addField('Umpires', umpires)
            .addField('Referee', referee);

        return message.channel.send({ embeds: [embed] });

    } catch (error) {
        console.error('Error fetching match details:', error);
        const embed = new MessageEmbed()
            .setColor(client.color)
            .setDescription('An error occurred while fetching match details.');
        return message.channel.send({ embeds: [embed] });
    }
}

async function fetchFromOffset(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch results');
        const data = await response.json();

        if (data.status !== 'success') {
            throw new Error('API response status not successful');
        }

        let dataArray = data.data;
        if (!dataArray) {
            return [];
        }

        const nextUrl = url.replace(/offset=\d+/, `offset=${data.info.totalRows}`);
        if (data.info.totalRows > dataArray.length) {
            const nextDataArray = await fetchFromOffset(nextUrl);
            dataArray = dataArray.concat(nextDataArray);
        }

        return dataArray;
    } catch (error) {
        console.error('Error in fetchFromOffset:', error);
        return [];
    }
}

function timeUntil(startTime, currentTime) {
    const diffInSeconds = (startTime - currentTime) / 1000;
    const diffInMinutes = diffInSeconds / 60;
    const diffInHours = diffInMinutes / 60;
    const diffInDays = diffInHours / 24;

    if (diffInSeconds < 60) {
        return `${Math.floor(diffInSeconds)} seconds`;
    } else if (diffInMinutes < 60) {
        return `${Math.floor(diffInMinutes)} minutes`;
    } else if (diffInHours < 24) {
        return `${Math.floor(diffInHours)} hours`;
    } else {
        return `${Math.floor(diffInDays)} days`;
    }
}