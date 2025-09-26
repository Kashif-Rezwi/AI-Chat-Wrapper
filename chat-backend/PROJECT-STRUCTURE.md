# 🏗️ Project Structure

## 📁 **Clean, Organized Directory Structure**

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

## 🎯 **Best Practices Followed**

### **1. Separation of Concerns**
- **Controllers**: Handle HTTP requests/responses
- **Services**: Business logic (AI communication)
- **Middleware**: Cross-cutting concerns (errors, rate limiting)
- **Routes**: URL routing and endpoint organization
- **Utils**: Reusable utility functions
- **Types**: TypeScript definitions
- **Config**: Environment and configuration management

### **2. Clean Architecture**
- **Single Responsibility**: Each file has one clear purpose
- **Easy to Navigate**: Logical directory structure
- **Scalable**: Easy to add new features
- **Maintainable**: Clear separation of concerns

### **3. Production-Ready**
- **Clean Code**: Simple and well-commented
- **Type Safety**: Full TypeScript coverage
- **Error Handling**: Consistent error responses
- **Security**: Input validation and rate limiting

## 🚀 **How It Works**

### **Request Flow**
```
1. server.ts          # Entry point, starts Express server
2. routes/index.ts    # Main router, applies general middleware
3. routes/chatRoutes.ts # Chat-specific routing
4. controllers/chatController.ts # Handles the request
5. services/aiService.ts # Communicates with Groq AI
6. Back through the chain with response
```

### **Key Features**
- ✅ **Simple Logging** - Console.log only
- ✅ **Pure AI Integration** - Groq only
- ✅ **Clean Error Handling** - Consistent error responses
- ✅ **Rate Limiting** - Prevents abuse
- ✅ **Input Validation** - Zod schemas
- ✅ **Type Safety** - Full TypeScript support

## 📚 **Learning Path**

For beginners, study the files in this order:

1. **`server.ts`** - Understand Express setup
2. **`config/index.ts`** - See configuration management
3. **`routes/index.ts`** - Learn routing basics
4. **`controllers/chatController.ts`** - HTTP request handling
5. **`services/aiService.ts`** - Business logic
6. **`middleware/errorHandler.ts`** - Error handling
7. **`utils/validation.ts`** - Input validation

## 🎉 **Result**

Perfect balance of:
- **🏗️ Professional structure** for real-world projects
- **🎓 Beginner-friendly code** that's easy to understand
- **⚡ Simple implementation** without over-engineering
- **📈 Production-ready architecture** for deployment