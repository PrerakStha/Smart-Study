import mongoose from 'mongoose';

// One row per student per document per day, so refreshing the page doesn't flood the history
const summaryViewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', required: true },
  day: { type: String, required: true }, // YYYY-MM-DD, Nepal time
  viewedAt: { type: Date, required: true }, // last time it was opened that day
});

summaryViewSchema.index({ userId: 1, documentId: 1, day: 1 }, { unique: true });

export const SummaryView = mongoose.model('SummaryView', summaryViewSchema);