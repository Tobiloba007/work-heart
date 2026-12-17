import type { Permission, Role } from '../rbac';

export interface Actor {
  userId: string;
  tenantId: string;
  /** Primary role, used for navigation and default scope. */
  role: Role;
  /** Primary role plus every active extra grant. */
  roles: Role[];
  permissions: Set<Permission>;
  user: Record<string, any>;
  tenant: Record<string, any>;
}
