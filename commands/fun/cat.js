









const { MessageEmbed } = require('discord.js');

module.exports = {
    name: 'cat',
    category: 'fun',

    run: async (client, message, args) => {
        try {
            // Directly use the image URL provided by the API
            const response = await fetch('https://anilove-api.vercel.app/images/cats');
            const data = await response.json();
            const imageUrl = `https://anilove-api.vercel.app${data.imageUrl}`; // This endpoint now serves the direct image URL

            // Create the embed message
            const embed = new MessageEmbed()
                .setColor(client.color)
                .setTitle('Here is a cute cat for you!')
                .setImage(imageUrl); // Ensure imageUrl is a direct link to the image file

            // Send the embed message
            message.channel.send({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            message.channel.send('Sorry, I couldn\'t fetch a cat image at the moment. Please try again later.');
        }
    }
};