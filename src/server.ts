import app from './app.js';
import { config } from './config/index.js';
import prisma from './config/database.js';

const startServer = async (): Promise<void> => {
  try {
    // Test database connection
    await prisma.$connect();
    // eslint-disable-next-line no-console
    console.log('✅ Database connected successfully');

    // Start server
    app.listen(config.port, () => {
      // eslint-disable-next-line no-console
      console.log(`
🚀 Server is running!
📍 Local:        http://localhost:${config.port}
📖 API Docs:     http://localhost:${config.port}/api-docs
🏥 Health:       http://localhost:${config.port}/health
🌍 Environment:  ${config.nodeEnv}
      `);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
const gracefulShutdown = async (): Promise<void> => {
  // eslint-disable-next-line no-console
  console.log('\n🛑 Shutting down gracefully...');

  try {
    await prisma.$disconnect();
    // eslint-disable-next-line no-console
    console.log('✅ Database disconnected');
    process.exit(0);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
};

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

startServer();
