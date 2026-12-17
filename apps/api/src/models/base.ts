import { Schema } from 'mongoose';
import { uuidv7 } from '../utils/id';

export interface SchemaOptions {
  /** Tenant collections carry `tenantId`; platform collections do not. */
  tenantScoped?: boolean;
  timestamps?: boolean;
  collection?: string;
}

/**
 * Every collection uses a uuid v7 string `_id` and UTC timestamps. Tenant
 * scoping is a required field on every company collection, so a query that
 * forgets it is a type error at the service boundary rather than a leak.
 */
export function defineSchema(fields: Record<string, unknown>, options: SchemaOptions = {}): Schema {
  const definition: Record<string, unknown> = {
    _id: { type: String, default: uuidv7 },
    ...(options.tenantScoped === false
      ? {}
      : { tenantId: { type: String, required: true, index: true } }),
    ...fields,
  };

  return new Schema(definition as never, {
    timestamps: options.timestamps !== false,
    versionKey: false,
    collection: options.collection,
    strict: true,
  });
}

export const json = Schema.Types.Mixed;
