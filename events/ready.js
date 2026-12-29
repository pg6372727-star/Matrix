module.exports = async (client) => {
  client.on('ready', () => {
    const statuses = [
      { name: 'Kaaju 💤 | .help', type: 'WATCHING' },
      { name: 'Protecting Servers', type: 'PLAYING' },
      { name: 'Kaaju Development', type: 'LISTENING' },
      { name: 'Kaaju 💤', type: 'LISTENING' }
    ];
    let index = 0;
    const updatePresence = () => {
      client.user.setPresence({ activities: [statuses[index]], status: 'online' });
      index = (index + 1) % statuses.length;
    };
    updatePresence();
    setInterval(updatePresence, 15000);
    client.logger.log(`Kaaju 💤 logged in as ${client.user.tag}`, 'ready');
  });
};
