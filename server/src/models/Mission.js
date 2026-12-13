import mongoose from 'mongoose';

const stageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    notes: { type: String, default: '', maxlength: 1000 },
    status: {
      type: String,
      enum: ['planned', 'in_progress', 'completed'],
      default: 'planned',
    },
    order: { type: Number, required: true, default: 0 },
  },
  { _id: true }
);

const missionSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    destination: {
      type: {
        type: String,
        enum: ['moon', 'planet', 'asteroid'],
        required: true,
      },
      name: { type: String, required: true, trim: true, maxlength: 80 },
      refId: { type: String, default: '' },
    },
    missionType: {
      type: String,
      enum: ['flyby', 'orbiter', 'lander', 'sample return'],
      required: true,
    },
    objective: { type: String, required: true, trim: true, maxlength: 400 },
    description: { type: String, default: '', maxlength: 2000 },
    status: {
      type: String,
      enum: ['draft', 'active', 'completed'],
      default: 'draft',
    },
    stages: {
      type: [stageSchema],
      default: [
        { title: 'Launch', notes: 'Ascent and parking orbit insertion', status: 'planned', order: 0 },
        { title: 'Transfer', notes: 'Interplanetary cruise trajectory', status: 'planned', order: 1 },
        { title: 'Arrival', notes: 'Orbit insertion or approach maneuver', status: 'planned', order: 2 },
        { title: 'Exploration', notes: 'Primary science operations', status: 'planned', order: 3 },
      ],
    },
    aiOutline: { type: String, default: '' },
    aiReport: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Mission = mongoose.model('Mission', missionSchema);
