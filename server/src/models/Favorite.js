import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    kind: {
      type: String,
      enum: ['apod', 'planet', 'asteroid'],
      required: true,
    },
    refId: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    meta: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

favoriteSchema.index({ owner: 1, kind: 1, refId: 1 }, { unique: true });

export const Favorite = mongoose.model('Favorite', favoriteSchema);
