import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import {
  EmailVerification,
  Invite,
  NotificationSetting,
  OnboardingAccount,
  PasswordReset,
  RoleGrant,
  Session,
  Streak,
  Tenant,
  User,
} from '../models';
import {
  ELEVATED_ROLES,
  ROLE_LABELS,
  ROLE_LEVEL,
  isRole,
  permissionsFor,
  requiresMfa,
  type Role,
} from '../rbac';
import { ApiError } from '../utils/ApiError';
import {
  decrypt,
  encrypt,
  generateTotpSecret,
  hashPassword,
  otpauthUrl,
  randomCode,
  randomToken,
  sha256,
  verifyPassword,
  verifyTotp,
} from '../utils/crypto';
import { addMinutes, toIsoDate } from '../utils/dates';
import { serialize } from '../utils/serialize';
import { writeAudit } from './audit.service';
import { resetCodeEmail, sendEmail, verificationCodeEmail } from './email.service';
import { provisionTenantDefaults } from './tenant.service';

const ACCESS_TTL_MS = 15 * 60 * 1000;
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const REMEMBER_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export interface IssuedTokens {
  accessToken: string;
  refreshToken: string;
  refreshMaxAgeMs: number;
}

export function publicUser(user: Record<string, any>, roles: Role[]) {
  return {
    id: String(user._id),
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    fullName: `${user.firstName} ${user.lastName}`.trim(),
    phone: user.phone,
    photoUrl: user.photoUrl,
    jobTitle: user.jobTitle,
    departmentId: user.departmentId,
    lineManagerId: user.lineManagerId,
    primaryRole: user.primaryRole,
    roles,
    hierarchyLevel: user.hierarchyLevel,
    status: user.status,
    isExecutive: user.isExecutive,
    emailVerified: user.emailVerified,
    mfaEnabled: user.mfaEnabled,
    hireDate: user.hireDate,
    birthDay: user.birthDay,
    birthMonth: user.birthMonth,
    birthdayPublic: user.birthdayPublic,
    emergencyContact: user.emergencyContact,
  };
}

export async function rolesForUser(tenantId: string, userId: string, primaryRole: string): Promise<Role[]> {
  const grants = await RoleGrant.find({ tenantId, userId, revokedAt: null }).lean();
  const roles: Role[] = [isRole(primaryRole) ? primaryRole : 'employee'];
  for (const grant of grants) if (isRole(String(grant.roleCode))) roles.push(grant.roleCode);
  return [...new Set(roles)];
}

export async function issueSession(
  user: Record<string, any>,
  tenant: Record<string, any>,
  options: { remember?: boolean; userAgent?: string; ip?: string } = {},
): Promise<IssuedTokens> {
  const refreshMaxAgeMs = options.remember ? REMEMBER_TTL_MS : REFRESH_TTL_MS;
  const jti = randomToken(16);

  const accessToken = jwt.sign(
    { sub: String(user._id), tenantId: String(tenant._id), role: user.primaryRole, type: 'access' },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'] },
  );

  const refreshToken = jwt.sign(
    { sub: String(user._id), tenantId: String(tenant._id), type: 'refresh', jti },
    env.JWT_REFRESH_SECRET,
    { expiresIn: options.remember ? '30d' : (env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn']) },
  );

  await Session.create({
    tenantId: String(tenant._id),
    userId: String(user._id),
    refreshTokenHash: sha256(refreshToken),
    userAgent: options.userAgent,
    ip: options.ip,
    expiresAt: new Date(Date.now() + refreshMaxAgeMs),
  });

  return { accessToken, refreshToken, refreshMaxAgeMs };
}

// ── Onboarding ──────────────────────────────────────────────────────────────

export async function createOnboardingAccount(input: {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  roleIntent?: string;
  extraGrants?: string[];
}) {
  const email = input.email.toLowerCase().trim();
  const existing = await OnboardingAccount.findOne({ email }).lean();
  if (existing && !existing.consumedAt) {
    throw ApiError.conflict('An account with this email is already being set up');
  }

  const code = randomCode(6);
  const account = await OnboardingAccount.create({
    email,
    passwordHash: await hashPassword(input.password),
    firstName: input.firstName,
    lastName: input.lastName,
    phone: input.phone,
    roleIntent: input.roleIntent,
    extraGrants: (input.extraGrants ?? []).filter((role) => isRole(role) && ELEVATED_ROLES.includes(role)),
    verificationCodeHash: sha256(code),
    verificationExpiresAt: addMinutes(new Date(), 10),
    verificationAttempts: 0,
  });

  await sendEmail(verificationCodeEmail({ to: email, code }));

  return {
    accountId: String(account._id),
    email,
    expiresAt: account.verificationExpiresAt,
    ...(env.NODE_ENV === 'production' ? {} : { devCode: code }),
  };
}

/** FR-ONB-02: a new code may be requested 45 seconds after the last one. */
export async function resendOnboardingCode(email: string) {
  const account = await OnboardingAccount.findOne({ email: email.toLowerCase().trim() });
  if (!account) throw ApiError.badRequest('No account is being set up for this email');
  if (account.emailVerified) throw ApiError.conflict('Email is already verified');
  if (account.consumedAt) throw ApiError.conflict('This account has already been used');

  const lastSentAt = account.updatedAt ? new Date(account.updatedAt).getTime() : 0;
  const waitMs = 45_000 - (Date.now() - lastSentAt);
  if (waitMs > 0) {
    throw new ApiError(
      429,
      'RATE_LIMITED',
      `Wait ${Math.ceil(waitMs / 1000)}s before requesting another code`,
    );
  }

  const code = randomCode(6);
  account.verificationCodeHash = sha256(code);
  account.verificationExpiresAt = addMinutes(new Date(), 10);
  account.verificationAttempts = 0;
  await account.save();

  await sendEmail(verificationCodeEmail({ to: account.email, code }));

  return {
    sent: true,
    expiresAt: account.verificationExpiresAt,
    ...(env.NODE_ENV === 'production' ? {} : { devCode: code }),
  };
}

export async function verifyOnboardingEmail(input: { email: string; code: string }) {
  const account = await OnboardingAccount.findOne({ email: input.email.toLowerCase().trim() });
  if (!account) throw ApiError.badRequest('Invalid or expired code');
  if (account.emailVerified) throw ApiError.conflict('Email is already verified');
  if (!account.verificationExpiresAt || account.verificationExpiresAt < new Date()) {
    throw ApiError.badRequest('Code has expired');
  }
  if (account.verificationAttempts >= 5) throw ApiError.badRequest('Too many attempts');

  if (sha256(input.code) !== account.verificationCodeHash) {
    account.verificationAttempts += 1;
    await account.save();
    throw ApiError.badRequest('Invalid or expired code');
  }

  account.emailVerified = true;
  account.verifiedAt = new Date();
  await account.save();

  const onboardingToken = jwt.sign(
    { sub: String(account._id), type: 'onboarding' },
    env.JWT_ACCESS_SECRET,
    { expiresIn: '30m' },
  );

  return { onboardingToken, email: account.email };
}

const RESERVED_SLUGS = new Set([
  'www',
  'api',
  'app',
  'admin',
  'mail',
  'support',
  'help',
  'billing',
  'status',
  'workheart',
  'login',
  'signup',
]);

export async function slugAvailable(slug: string) {
  const normalized = slug.toLowerCase().trim();
  const valid = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/.test(normalized);
  if (!valid) return { slug: normalized, available: false, reason: 'Use 3–30 letters, numbers or hyphens' };
  if (RESERVED_SLUGS.has(normalized)) return { slug: normalized, available: false, reason: 'Reserved' };
  const exists = await Tenant.exists({ slug: normalized });
  return { slug: normalized, available: !exists, reason: exists ? 'Already taken' : undefined };
}

export async function createWorkspace(input: {
  onboardingToken: string;
  name: string;
  slug: string;
  industry?: string;
  companySize?: string;
  registeredName?: string;
  cacNumber?: string;
  country?: string;
  timezone?: string;
  currency?: string;
  logoUrl?: string;
  extraGrants?: string[];
}) {
  let payload: { sub: string; type: string };
  try {
    payload = jwt.verify(input.onboardingToken, env.JWT_ACCESS_SECRET) as typeof payload;
  } catch {
    throw ApiError.unauthorized('Onboarding session has expired');
  }
  if (payload.type !== 'onboarding') throw ApiError.unauthorized('Invalid onboarding session');

  const account = await OnboardingAccount.findOne({ _id: payload.sub, emailVerified: true });
  if (!account || account.consumedAt) throw ApiError.conflict('This account has already been used');

  const availability = await slugAvailable(input.slug);
  if (!availability.available) throw ApiError.conflict(availability.reason ?? 'Slug is not available');

  const tenant = await Tenant.create({
    name: input.name,
    slug: availability.slug,
    industry: input.industry,
    companySize: input.companySize,
    registeredName: input.registeredName,
    cacNumber: input.cacNumber,
    country: input.country ?? 'NG',
    timezone: input.timezone ?? 'Africa/Lagos',
    currency: input.currency ?? 'NGN',
    logoUrl: input.logoUrl,
    settings: {},
    status: 'ACTIVE',
  });

  const user = await User.create({
    tenantId: String(tenant._id),
    email: account.email,
    passwordHash: account.passwordHash,
    firstName: account.firstName,
    lastName: account.lastName,
    phone: account.phone,
    primaryRole: 'super_admin',
    hierarchyLevel: ROLE_LEVEL.super_admin,
    status: 'ACTIVE',
    emailVerified: true,
    hireDate: toIsoDate(new Date()),
  });

  const grants = [...new Set([...(account.extraGrants ?? []), ...(input.extraGrants ?? [])])].filter(
    (role) => isRole(role) && ELEVATED_ROLES.includes(role) && role !== 'super_admin',
  );
  if (grants.length > 0) {
    await RoleGrant.insertMany(
      grants.map((roleCode) => ({
        tenantId: String(tenant._id),
        userId: String(user._id),
        roleCode,
        grantedBy: String(user._id),
        confirmedAt: new Date(),
      })),
    );
  }

  await Promise.all([
    provisionTenantDefaults(String(tenant._id)),
    NotificationSetting.create({ tenantId: String(tenant._id), userId: String(user._id) }),
    Streak.create({ tenantId: String(tenant._id), userId: String(user._id) }),
  ]);

  account.consumedAt = new Date();
  await account.save();

  await writeAudit({
    tenantId: String(tenant._id),
    actorId: String(user._id),
    action: 'tenant.created',
    entityType: 'tenant',
    entityId: String(tenant._id),
    metadata: { slug: tenant.slug, extraGrants: grants },
  });

  const tokens = await issueSession(user.toObject(), tenant.toObject());
  const roles = await rolesForUser(String(tenant._id), String(user._id), 'super_admin');

  return {
    tenant: serialize(tenant),
    user: publicUser(user.toObject(), roles),
    tokens,
  };
}

// ── Sign in ─────────────────────────────────────────────────────────────────

export async function login(input: {
  email: string;
  password: string;
  remember?: boolean;
  tenant: Record<string, any>;
  userAgent?: string;
  ip?: string;
}) {
  const user = await User.findOne({
    tenantId: String(input.tenant._id),
    email: input.email.toLowerCase().trim(),
  });

  if (!user || !user.passwordHash) throw ApiError.unauthorized('Email or password is incorrect');
  if (!(await verifyPassword(input.password, user.passwordHash))) {
    throw ApiError.unauthorized('Email or password is incorrect');
  }
  if (user.status === 'INVITED') throw ApiError.forbidden('Accept your invite before signing in');
  if (user.status === 'INACTIVE') throw ApiError.forbidden('This account is inactive');

  const roles = await rolesForUser(String(input.tenant._id), String(user._id), user.primaryRole);

  if (user.mfaEnabled) {
    const mfaToken = jwt.sign(
      { sub: String(user._id), tenantId: String(input.tenant._id), type: 'mfa' },
      env.JWT_ACCESS_SECRET,
      { expiresIn: '5m' },
    );
    return { mfaRequired: true as const, mfaToken };
  }

  user.lastLoginAt = new Date();
  await user.save();

  const tokens = await issueSession(user.toObject(), input.tenant, {
    remember: input.remember,
    userAgent: input.userAgent,
    ip: input.ip,
  });

  await writeAudit({
    tenantId: String(input.tenant._id),
    actorId: String(user._id),
    action: 'auth.sign_in',
    entityType: 'user',
    entityId: String(user._id),
    ip: input.ip,
    userAgent: input.userAgent,
  });

  return {
    mfaRequired: false as const,
    // RBAC-07: Level 2 and above must enrol two-step verification before using the workspace.
    mfaSetupRequired: requiresMfa(roles) && !user.mfaEnabled,
    user: publicUser(user.toObject(), roles),
    tenant: serialize(input.tenant),
    tokens,
  };
}

export async function refreshSession(refreshToken: string, meta: { userAgent?: string; ip?: string }) {
  let payload: { sub: string; tenantId: string; type: string };
  try {
    payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as typeof payload;
  } catch {
    throw ApiError.unauthorized('Refresh token is invalid or expired');
  }
  if (payload.type !== 'refresh') throw ApiError.unauthorized('Invalid token type');

  const session = await Session.findOne({
    refreshTokenHash: sha256(refreshToken),
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  });
  if (!session) throw ApiError.unauthorized('Session has ended');

  const [user, tenant] = await Promise.all([
    User.findOne({ _id: payload.sub, tenantId: payload.tenantId }),
    Tenant.findOne({ _id: payload.tenantId }),
  ]);
  if (!user || !tenant || user.status === 'INACTIVE') throw ApiError.unauthorized('Session has ended');

  session.revokedAt = new Date();
  await session.save();

  const tokens = await issueSession(user.toObject(), tenant.toObject(), meta);
  const roles = await rolesForUser(String(tenant._id), String(user._id), user.primaryRole);

  return { user: publicUser(user.toObject(), roles), tenant: serialize(tenant), tokens };
}

export async function logout(refreshToken?: string): Promise<void> {
  if (!refreshToken) return;
  await Session.updateOne(
    { refreshTokenHash: sha256(refreshToken), revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
}

// ── MFA ─────────────────────────────────────────────────────────────────────

export async function mfaEnrollStart(actor: { userId: string; tenantId: string; user: Record<string, any> }) {
  const secret = generateTotpSecret();
  await User.updateOne(
    { _id: actor.userId, tenantId: actor.tenantId },
    { $set: { mfaPendingSecretEnc: encrypt(secret) } },
  );
  return {
    secret,
    otpauthUrl: otpauthUrl(secret, actor.user.email),
    recoveryCodes: [] as string[],
  };
}

export async function mfaEnrollFinish(
  actor: { userId: string; tenantId: string; user: Record<string, any> },
  code: string,
) {
  const user = await User.findOne({ _id: actor.userId, tenantId: actor.tenantId });
  if (!user?.mfaPendingSecretEnc) throw ApiError.badRequest('Start two-step setup first');

  const secret = decrypt(user.mfaPendingSecretEnc);
  if (!verifyTotp(secret, code)) throw ApiError.badRequest('That code is not valid');

  const recoveryCodes = Array.from({ length: 8 }, () => randomToken(6).slice(0, 10));
  user.mfaSecretEnc = encrypt(secret);
  user.mfaPendingSecretEnc = undefined;
  user.mfaEnabled = true;
  user.mfaRecoveryCodes = recoveryCodes.map((value) => sha256(value));
  await user.save();

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'auth.mfa_enabled',
    entityType: 'user',
    entityId: actor.userId,
  });

  return { enabled: true, recoveryCodes };
}

export async function mfaVerify(input: {
  mfaToken: string;
  code: string;
  remember?: boolean;
  userAgent?: string;
  ip?: string;
}) {
  let payload: { sub: string; tenantId: string; type: string };
  try {
    payload = jwt.verify(input.mfaToken, env.JWT_ACCESS_SECRET) as typeof payload;
  } catch {
    throw ApiError.unauthorized('Two-step session has expired');
  }
  if (payload.type !== 'mfa') throw ApiError.unauthorized('Invalid two-step session');

  const [user, tenant] = await Promise.all([
    User.findOne({ _id: payload.sub, tenantId: payload.tenantId }),
    Tenant.findOne({ _id: payload.tenantId }),
  ]);
  if (!user || !tenant || !user.mfaSecretEnc) throw ApiError.unauthorized('Two-step is not set up');

  const secret = decrypt(user.mfaSecretEnc);
  const normalized = input.code.replace(/\s/g, '');
  const recoveryIndex = user.mfaRecoveryCodes.indexOf(sha256(normalized));
  const valid = verifyTotp(secret, normalized) || recoveryIndex !== -1;

  if (!valid) throw ApiError.unauthorized('That code is not valid');
  if (recoveryIndex !== -1) {
    user.mfaRecoveryCodes.splice(recoveryIndex, 1);
    await user.save();
  }

  user.lastLoginAt = new Date();
  await user.save();

  const tokens = await issueSession(user.toObject(), tenant.toObject(), {
    remember: input.remember,
    userAgent: input.userAgent,
    ip: input.ip,
  });
  const roles = await rolesForUser(String(tenant._id), String(user._id), user.primaryRole);

  await writeAudit({
    tenantId: String(tenant._id),
    actorId: String(user._id),
    action: 'auth.sign_in',
    entityType: 'user',
    entityId: String(user._id),
    metadata: { mfa: true },
    ip: input.ip,
    userAgent: input.userAgent,
  });

  return { user: publicUser(user.toObject(), roles), tenant: serialize(tenant), tokens };
}

// ── Password reset ──────────────────────────────────────────────────────────

export async function forgotPassword(input: { email: string; tenant: Record<string, any> }) {
  const user = await User.findOne({
    tenantId: String(input.tenant._id),
    email: input.email.toLowerCase().trim(),
  });

  if (user) {
    const code = randomCode(6);
    await PasswordReset.create({
      tenantId: String(input.tenant._id),
      userId: String(user._id),
      codeHash: sha256(code),
      expiresAt: addMinutes(new Date(), 10),
    });
    await sendEmail(resetCodeEmail({ to: user.email, code }));
    return { sent: true, ...(env.NODE_ENV === 'production' ? {} : { devCode: code }) };
  }

  return { sent: true };
}

export async function verifyResetCode(input: {
  email: string;
  code: string;
  tenant: Record<string, any>;
}) {
  const user = await User.findOne({
    tenantId: String(input.tenant._id),
    email: input.email.toLowerCase().trim(),
  });
  if (!user) throw ApiError.badRequest('Invalid or expired code');

  const reset = await PasswordReset.findOne({
    tenantId: String(input.tenant._id),
    userId: String(user._id),
    usedAt: null,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  if (!reset || reset.attempts >= 5) throw ApiError.badRequest('Invalid or expired code');
  if (sha256(input.code) !== reset.codeHash) {
    reset.attempts += 1;
    await reset.save();
    throw ApiError.badRequest('Invalid or expired code');
  }

  const resetToken = jwt.sign(
    { sub: String(user._id), tenantId: String(input.tenant._id), type: 'reset' },
    env.JWT_ACCESS_SECRET,
    { expiresIn: '10m' },
  );
  return { resetToken };
}

export async function resetPassword(input: { resetToken: string; password: string }) {
  let payload: { sub: string; tenantId: string; type: string };
  try {
    payload = jwt.verify(input.resetToken, env.JWT_ACCESS_SECRET) as typeof payload;
  } catch {
    throw ApiError.unauthorized('Reset session has expired');
  }
  if (payload.type !== 'reset') throw ApiError.unauthorized('Invalid reset session');

  const user = await User.findOne({ _id: payload.sub, tenantId: payload.tenantId });
  if (!user) throw ApiError.notFound('Account not found');

  user.passwordHash = await hashPassword(input.password);
  await user.save();

  await Promise.all([
    Session.updateMany(
      { tenantId: payload.tenantId, userId: payload.sub, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    ),
    PasswordReset.updateMany(
      { tenantId: payload.tenantId, userId: payload.sub, usedAt: null },
      { $set: { usedAt: new Date() } },
    ),
  ]);

  await writeAudit({
    tenantId: payload.tenantId,
    actorId: payload.sub,
    action: 'auth.password_reset',
    entityType: 'user',
    entityId: payload.sub,
  });

  return { reset: true };
}

// ── Invites ─────────────────────────────────────────────────────────────────

export async function inviteDetails(token: string) {
  const invite = await Invite.findOne({ tokenHash: sha256(token) }).lean();
  if (!invite) throw ApiError.notFound('Invite not found');
  if (invite.status === 'REVOKED') throw ApiError.badRequest('This invite was revoked');
  if (invite.status === 'ACCEPTED') throw ApiError.badRequest('This invite was already accepted');
  if (invite.expiresAt < new Date()) throw ApiError.badRequest('This invite has expired');

  const [user, tenant] = await Promise.all([
    User.findOne({ _id: invite.userId, tenantId: invite.tenantId }).lean(),
    Tenant.findOne({ _id: invite.tenantId }).lean(),
  ]);
  if (!user || !tenant) throw ApiError.notFound('Invite not found');

  const roles = await rolesForUser(String(tenant._id), String(user._id), user.primaryRole);

  return {
    tenant: { name: tenant.name, logoUrl: tenant.logoUrl, slug: tenant.slug },
    user: {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      jobTitle: user.jobTitle,
      departmentId: user.departmentId,
    },
    access: roles.map((role) => ROLE_LABELS[role]),
    mfaRequired: requiresMfa(roles),
    expiresAt: invite.expiresAt,
  };
}

export async function acceptInvite(input: { token: string; password: string }) {
  const invite = await Invite.findOne({ tokenHash: sha256(input.token) });
  if (!invite) throw ApiError.notFound('Invite not found');
  if (invite.status === 'REVOKED') throw ApiError.badRequest('This invite was revoked');
  if (invite.status === 'ACCEPTED') throw ApiError.badRequest('This invite was already accepted');
  if (invite.expiresAt < new Date()) throw ApiError.badRequest('This invite has expired');

  const [user, tenant] = await Promise.all([
    User.findOne({ _id: invite.userId, tenantId: invite.tenantId }),
    Tenant.findOne({ _id: invite.tenantId }),
  ]);
  if (!user || !tenant) throw ApiError.notFound('Invite not found');

  user.passwordHash = await hashPassword(input.password);
  user.status = 'ACTIVE';
  user.emailVerified = true;
  await user.save();

  invite.status = 'ACCEPTED';
  invite.acceptedAt = new Date();
  await invite.save();

  const tokens = await issueSession(user.toObject(), tenant.toObject());
  const roles = await rolesForUser(String(tenant._id), String(user._id), user.primaryRole);

  await writeAudit({
    tenantId: String(tenant._id),
    actorId: String(user._id),
    action: 'invite.accepted',
    entityType: 'user',
    entityId: String(user._id),
  });

  return { user: publicUser(user.toObject(), roles), tenant: serialize(tenant), tokens };
}

export async function createInvites(input: {
  tenantId: string;
  actorId: string;
  userIds: string[];
  message?: string;
  sendAt?: Date;
}) {
  const tenant = await Tenant.findOne({ _id: input.tenantId }).lean();
  if (!tenant) throw ApiError.notFound('Workspace not found');

  const users = await User.find({ tenantId: input.tenantId, _id: { $in: input.userIds } }).lean();
  const created: string[] = [];

  for (const user of users) {
    const token = randomToken(32);
    await Invite.create({
      tenantId: input.tenantId,
      userId: String(user._id),
      tokenHash: sha256(token),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      sendAt: input.sendAt,
      status: input.sendAt ? 'QUEUED' : 'SENT',
      message: input.message,
      sentBy: input.actorId,
    });

    if (!input.sendAt) {
      await sendEmail({
        to: user.email,
        subject: `You're invited to ${tenant.name} on WorkHeart`,
        text: `Hi ${user.firstName}, accept your invite: ${env.APP_BASE_URL}/invite/${token}`,
      });
    }
    created.push(String(user._id));
  }

  return { invited: created.length, userIds: created };
}

/** FR-ONB-12: invite status list for the setup screens. */
export async function listInvites(tenantId: string) {
  const invites = await Invite.find({ tenantId }).sort({ createdAt: -1 }).lean();
  const users = await User.find({
    tenantId,
    _id: { $in: invites.map((invite) => invite.userId) },
  }).lean();

  return invites.map((invite) => {
    const user = users.find((item) => String(item._id) === String(invite.userId));
    return {
      id: String(invite._id),
      userId: invite.userId,
      email: user?.email,
      firstName: user?.firstName,
      lastName: user?.lastName,
      jobTitle: user?.jobTitle,
      status: invite.status,
      expiresAt: invite.expiresAt,
      sendAt: invite.sendAt,
      acceptedAt: invite.acceptedAt,
      createdAt: invite.createdAt,
    };
  });
}

export async function resendInvite(input: {
  tenantId: string;
  actorId: string;
  inviteId: string;
}) {
  const invite = await Invite.findOne({ _id: input.inviteId, tenantId: input.tenantId });
  if (!invite) throw ApiError.notFound('Invite not found');
  if (invite.status === 'ACCEPTED') throw ApiError.conflict('This invite was already accepted');

  const [user, tenant] = await Promise.all([
    User.findOne({ _id: invite.userId, tenantId: input.tenantId }).lean(),
    Tenant.findOne({ _id: input.tenantId }).lean(),
  ]);
  if (!user || !tenant) throw ApiError.notFound('Invite not found');

  const token = randomToken(32);
  invite.tokenHash = sha256(token);
  invite.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  invite.status = 'SENT';
  invite.sendAt = undefined;
  await invite.save();

  await sendEmail({
    to: user.email,
    subject: `You're invited to ${tenant.name} on WorkHeart`,
    text: `Hi ${user.firstName}, accept your invite: ${env.APP_BASE_URL}/invite/${token}`,
  });

  await writeAudit({
    tenantId: input.tenantId,
    actorId: input.actorId,
    action: 'invite.resent',
    entityType: 'invite',
    entityId: String(invite._id),
  });

  return { sent: true, expiresAt: invite.expiresAt };
}

export async function revokeInvite(input: { tenantId: string; actorId: string; inviteId: string }) {
  const invite = await Invite.findOneAndUpdate(
    { _id: input.inviteId, tenantId: input.tenantId, status: { $ne: 'ACCEPTED' } },
    { $set: { status: 'REVOKED' } },
    { new: true, lean: true },
  );
  if (!invite) throw ApiError.notFound('Invite not found or already accepted');

  await writeAudit({
    tenantId: input.tenantId,
    actorId: input.actorId,
    action: 'invite.revoked',
    entityType: 'invite',
    entityId: input.inviteId,
  });

  return { revoked: true };
}

export async function sendPasswordResetEmail(input: {
  tenantId: string;
  userId: string;
  actorId: string;
}) {
  const user = await User.findOne({ _id: input.userId, tenantId: input.tenantId });
  if (!user) throw ApiError.notFound('Employee not found');

  const code = randomCode(6);
  await PasswordReset.create({
    tenantId: input.tenantId,
    userId: input.userId,
    codeHash: sha256(code),
    expiresAt: addMinutes(new Date(), 10),
  });
  await sendEmail(resetCodeEmail({ to: user.email, code }));

  await writeAudit({
    tenantId: input.tenantId,
    actorId: input.actorId,
    action: 'auth.password_reset_email',
    entityType: 'user',
    entityId: input.userId,
  });

  return { sent: true };
}

export async function createEmailVerification(tenantId: string, userId: string) {
  const code = randomCode(6);
  await EmailVerification.create({
    tenantId,
    userId,
    codeHash: sha256(code),
    expiresAt: addMinutes(new Date(), 10),
  });
  return code;
}

export function permissionsForRoles(roles: Role[]) {
  return [...permissionsFor(roles)];
}
