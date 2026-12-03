import mongoose from 'mongoose';
import { cleanJson } from '../utils/cleanJson.js';

const summarySchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true,
      unique: true, // one summary per document (also indexes the lookup, NFR13)
    },
    content: { type: String, required: true },
    keyPoints: { type: [String], default: [] },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

summarySchema.set('toJSON', { transform: cleanJson });

export const Summary = mongoose.model('Summary', summarySchema);