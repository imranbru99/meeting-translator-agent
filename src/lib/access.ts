import { hasPermission, type Actor } from "./actor";

export function canReadSession(actor: Actor, ownerId: string) {
  if (!hasPermission(actor, "sessions.read")) return false;
  if (ownerId === actor.id) return true;
  return hasPermission(actor, "admin.access");
}

export function canWriteSession(actor: Actor, ownerId: string) {
  if (!hasPermission(actor, "sessions.write")) return false;
  if (ownerId === actor.id) return true;
  return hasPermission(actor, "admin.access");
}

export function canDeleteSession(actor: Actor, ownerId: string) {
  if (ownerId === actor.id && hasPermission(actor, "sessions.write")) return true;
  return hasPermission(actor, "sessions.delete");
}
