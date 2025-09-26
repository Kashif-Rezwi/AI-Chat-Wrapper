// Chat model for MongoDB
import mongoose, { Document, Schema } from 'mongoose';

// Chat message interface
export interface IChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

// Chat interface
export interface IChat extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  messages: IChatMessage[];
  systemPrompt?: string; // Optional system prompt for this chat
  createdAt: Date;
  updatedAt: Date;
}

// Chat message schema
const chatMessageSchema = new Schema<IChatMessage>({
  role: {
    type: String,
    enum: ['user', 'assistant', 'system'],
    required: true
  },
  content: {
    type: String,
    required: true,
    maxlength: [5000, 'Message content too long']
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

// Chat schema
const chatSchema = new Schema<IChat>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  title: {
    type: String,
    required: [true, 'Chat title is required'],
    maxlength: [100, 'Chat title too long'],
    default: 'New Chat'
  },
  systemPrompt: {
    type: String,
    maxlength: [2000, 'System prompt too long'],
    default: ''
  },
  messages: [chatMessageSchema]
}, {
  timestamps: true, // Automatically adds createdAt and updatedAt
  toJSON: {
    transform: function(doc, ret) {
      // Convert _id to id for consistency
      ret.id = ret._id;
      delete ret._id;
      delete (ret as any).__v;
      return ret;
    }
  }
});

// Index for efficient queries
chatSchema.index({ userId: 1, createdAt: -1 });

// Create and export the model
export const Chat = mongoose.model<IChat>('Chat', chatSchema);
