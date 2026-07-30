require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const logger = require('./utils/logger');

process.on('unhandledRejection', err => logger.error('Unhandled promise rejection', err));
process.on('uncaughtException', err => logger.error('Uncaught exception', err));

connectDB()
  .then(() => {
    logger.info('MongoDB connected');
    app.listen(process.env.PORT, () => logger.info(`Server running on port ${process.env.PORT}`));
  })
  .catch(err => logger.error('MongoDB connection error', err));
