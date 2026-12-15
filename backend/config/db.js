const db = require('../models');

async function connectDatabase() {
    await db.sequelize.authenticate();
    console.log('Database connected successfully');

    await db.sequelize.sync({ alter: process.env.DB_SYNC_ALTER === 'true' });
    console.log('Database synchronized');
}

module.exports = connectDatabase;
