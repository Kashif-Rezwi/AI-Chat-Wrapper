// Main server file
import express from 'express';
import cors from 'cors';
import config from './config/index.js';
import { connectDatabase } from './config/database.js';
import routes from './api/routes/index.js';

// Create Express application
const app = express();

console.log('🚀 Starting chat backend server...');

// CORS - Allow requests from frontend
app.use(cors({
  origin: config.allowedOrigins,
  credentials: true,
}));

// Parse JSON requests
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// API routes
app.use('/api', routes);


// Start the server
async function startServer() {
  try {
    // Connect to database
    await connectDatabase();
    
    // Start the server
    app.listen(config.port, () => {
      console.log(`✅ Server running on http://localhost:${config.port}`);
      console.log(`📝 Environment: ${config.isDev ? 'development' : 'production'}`);
      console.log('\n📋 Available endpoints:');
      console.log('🔐 Authentication:');
      console.log(`   POST http://localhost:${config.port}/api/auth/register`);
      console.log(`   POST http://localhost:${config.port}/api/auth/login`);
      console.log(`   POST http://localhost:${config.port}/api/auth/logout`);
      console.log(`   GET  http://localhost:${config.port}/api/auth/profile`);
      console.log('💬 Chat (Authentication Required):');
      console.log(`   POST http://localhost:${config.port}/api/chat`);
      console.log(`   GET  http://localhost:${config.port}/api/chat`);
      console.log(`   GET  http://localhost:${config.port}/api/chat/:id`);
      console.log(`   POST http://localhost:${config.port}/api/chat/new`);
      console.log(`   PUT  http://localhost:${config.port}/api/chat/:id`);
      console.log(`   DELETE http://localhost:${config.port}/api/chat/:id`);
      console.log('🤖 System Prompts:');
      console.log(`   GET  http://localhost:${config.port}/api/chat/:id/system-prompt`);
      console.log(`   PUT  http://localhost:${config.port}/api/chat/:id/system-prompt`);
      console.log('🏥 Health:');
      console.log(`   GET  http://localhost:${config.port}/api/health`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

export default app;