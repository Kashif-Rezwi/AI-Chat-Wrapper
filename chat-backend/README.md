# 🤖 Chat Backend API

A clean, well-organized TypeScript chat backend with AI integration using Groq (free tier).

## ✨ Features

- 💬 **Chat with AI** using Groq's free API
- 🏗️ **Professional Structure** following best practices
- 🛡️ **Input validation** and error handling
- 🚦 **Rate limiting** to prevent abuse
- 📝 **TypeScript** for better code quality
- 🎓 **Beginner-friendly** and easy to understand

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set up Environment
```bash
# Copy the example environment file
cp env.example .env

# Edit .env and add your Groq API key
```

Get your free Groq API key from [console.groq.com](https://console.groq.com)

### 3. Run the Server
```bash
# Development mode (auto-reload)
npm run dev

# Production mode
npm run build
npm start
```

The server will start at `http://localhost:8000`

## 📡 API Endpoints

### Health Check
```
GET /api/health
```

### Chat with AI
```
POST /api/chat
Content-Type: application/json

{
  "messages": [
    {
      "role": "user",
      "content": "Hello! How are you?"
    }
  ],
  "temperature": 0.7,
  "maxTokens": 1000
}
```

## 📁 Project Structure

```
src/
├── config/
│   └── index.ts              # Configuration management
├── controllers/
│   ├── chatController.ts     # Chat request handlers
│   └── healthController.ts   # Health check handlers
├── middleware/
│   ├── errorHandler.ts       # Error handling middleware
│   └── rateLimiter.ts        # Rate limiting middleware
├── routes/
│   ├── index.ts              # Main routes combiner
│   ├── chatRoutes.ts         # Chat-specific routes
│   └── healthRoutes.ts       # Health check routes
├── services/
│   └── aiService.ts          # AI communication service
├── types/
│   └── index.ts              # TypeScript type definitions
├── utils/
│   └── validation.ts         # Input validation utilities
└── server.ts                 # Main server entry point
```

## 🏗️ Architecture

### **Clean Separation of Concerns**
- **Controllers**: Handle HTTP requests/responses
- **Services**: Business logic (AI communication)
- **Middleware**: Cross-cutting concerns (errors, rate limiting)
- **Routes**: URL routing and endpoint organization
- **Utils**: Reusable utility functions
- **Types**: TypeScript definitions
- **Config**: Environment and configuration management

### **Request Flow**
```
Request → Routes → Controllers → Services → Response
```

## 🛠️ How It Works

1. **Server Setup** (`server.ts`) - Creates Express server with middleware
2. **Routing** (`routes/`) - Organizes API endpoints
3. **Controllers** (`controllers/`) - Handle HTTP requests
4. **Services** (`services/`) - Business logic and AI communication
5. **Middleware** (`middleware/`) - Error handling and rate limiting
6. **Validation** (`utils/validation.ts`) - Input validation with Zod

## 🔧 Customization

### Change AI Model
Edit `services/aiService.ts`:
```typescript
const model = groq('llama-3.1-70b-versatile'); // Larger model
```

### Adjust Rate Limits
Edit `middleware/rateLimiter.ts`:
```typescript
export const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Time window
  max: 200, // Max requests per window
});
```

### Add New Endpoints
1. Create controller in `controllers/`
2. Create routes in `routes/`
3. Add to main router in `routes/index.ts`

## 🐛 Troubleshooting

### "Invalid or missing Groq API key"
- Make sure you have a `.env` file with `GROQ_API_KEY=your_key_here`
- Get a free API key from [console.groq.com](https://console.groq.com)

### "Port already in use"
- Change the port in `.env`: `PORT=8001`
- Or kill the process using the port: `lsof -ti:8000 | xargs kill -9`

### "Too many requests"
- Wait 15 minutes for rate limit to reset
- Or adjust rate limits in `middleware/rateLimiter.ts`

## 🎓 Learning Guide

For beginners, study the files in this order:

1. **`server.ts`** - Express server setup
2. **`config/index.ts`** - Configuration management
3. **`routes/index.ts`** - Routing basics
4. **`controllers/chatController.ts`** - Request handling
5. **`services/aiService.ts`** - Business logic
6. **`middleware/errorHandler.ts`** - Error handling

## 📚 Best Practices Implemented

- ✅ **Separation of Concerns** - Each component has a single responsibility
- ✅ **Clean Architecture** - Logical organization and flow
- ✅ **Error Handling** - Consistent error responses
- ✅ **Input Validation** - Secure data validation
- ✅ **Rate Limiting** - API protection
- ✅ **Type Safety** - Full TypeScript coverage
- ✅ **Environment Config** - Secure configuration management

## 🤝 Contributing

This project follows industry best practices while remaining beginner-friendly:
- Add new features following the established structure
- Keep code simple and well-commented
- Follow the separation of concerns principle
- Write clear, descriptive function and variable names

## 📄 License

MIT - Feel free to use this code for learning and projects!