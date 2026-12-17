import { model, models } from 'mongoose';
import { defineSchema } from './base';

const onboardingAccountSchema = defineSchema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    phone: String,
    roleIntent: String,
    extraGrants: { type: [String], default: [] },
    emailVerified: { type: Boolean, default: false },
    verificationCodeHash: String,
    verificationExpiresAt: Date,
    verificationAttempts: { type: Number, default: 0 },
    verifiedAt: Date,
    consumedAt: Date,
  },
  { tenantScoped: false, collection: 'onboarding_accounts' },
);

const sessionSchema = defineSchema(
  {
    userId: { type: String, required: true, index: true },
    refreshTokenHash: { type: String, required: true, unique: true },
    userAgent: String,
    ip: String,
    expiresAt: { type: Date, required: true, index: true },
    revokedAt: Date,
  },
  { collection: 'sessions' },
);

const passwordResetSchema = defineSchema(
  {
    userId: { type: String, required: true, index: true },
    codeHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    usedAt: Date,
  },
  { collection: 'password_resets' },
);

const emailVerificationSchema = defineSchema(
  {
    userId: { type: String, required: true, index: true },
    codeHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    usedAt: Date,
  },
  { collection: 'email_verifications' },
);

const idempotencyKeySchema = defineSchema(
  {
    key: { type: String, required: true },
    userId: { type: String, required: true },
    method: { type: String, required: true },
    path: { type: String, required: true },
    statusCode: Number,
    response: { type: Object },
    expiresAt: { type: Date, required: true, index: true },
  },
  { collection: 'idempotency_keys' },
);
idempotencyKeySchema.index({ tenantId: 1, key: 1, userId: 1 }, { unique: true });

export const OnboardingAccount =
  models.OnboardingAccount ?? model('OnboardingAccount', onboardingAccountSchema);
export const Session = models.Session ?? model('Session', sessionSchema);
export const PasswordReset = models.PasswordReset ?? model('PasswordReset', passwordResetSchema);
export const EmailVerification =
  models.EmailVerification ?? model('EmailVerification', emailVerificationSchema);
export const IdempotencyKey =
  models.IdempotencyKey ?? model('IdempotencyKey', idempotencyKeySchema);
