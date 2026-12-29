module.exports = async (client) => {
  client.on('ready', async () => {
    try {
      const savedNoPrefix = await client.db.get(`noprefix_${client.user.id}`);
      const configuredNoPrefix = Array.isArray(client.config.np) ? client.config.np.filter(id => /^\\d{17,20}$/.test(id)) : [];
      client.noprefix = new Set([...configuredNoPrefix, ...(Array.isArray(savedNoPrefix) ? savedNoPrefix : [])]);
      client.logger.log(`Loaded ${client.noprefix.size} No Prefix users.`, 'ready');
    } catch (error) {
      client.logger.log(`Could not load No Prefix users: ${error.message}`, 'warn');
    }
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
