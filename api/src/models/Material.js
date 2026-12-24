import mongoose from 'mongoose';

const materialSchema = new mongoose.Schema(
  {
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    type: {
      type: String,
      enum: [
        'Important topic',
        'Notes',
        'Syllabus',
        'Curriculum',
        'Other',
      ],
      required: true,
    },

    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },

    fileName: {
      type: String,
      trim: true,
      default: null,
    },

    fileUrl: {
      type: String,
      default: null,
    },

    fileType: {
      type: String,
      default: null,
    },

    fileSize: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Show newest materials first
materialSchema.index({
  createdAt: -1,
});

// Convert MongoDB _id to id for frontend
materialSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Material = mongoose.model(
  'Material',
  materialSchema
);