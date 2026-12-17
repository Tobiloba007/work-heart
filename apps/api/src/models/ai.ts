import { model, models } from 'mongoose';
import { defineSchema } from './base';

const aiQuerySchema = defineSchema(
  {
    userId: { type: String, required: true, index: true },
    questionHash: String,
    toolsUsed: { type: [String], default: [] },
    refused: { type: Boolean, default: false },
    tokensIn: Number,
    tokensOut: Number,
  },
  { collection: 'ai_queries' },
);

export const AiQuery = models.AiQuery ?? model('AiQuery', aiQuerySchema);
