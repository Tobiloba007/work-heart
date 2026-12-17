import { model, models } from 'mongoose';
import { defineSchema } from './base';

const documentSchema = defineSchema(
  {
    ownerId: { type: String, index: true },
    category: { type: String, required: true },
    name: { type: String, required: true },
    storageKey: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    isExecutive: { type: Boolean, default: false },
    status: String,
    expiresOn: String,
    uploadedBy: String,
    scanStatus: { type: String, default: 'PENDING' },
  },
  { collection: 'documents' },
);

export const Document = models.Document ?? model('Document', documentSchema);
