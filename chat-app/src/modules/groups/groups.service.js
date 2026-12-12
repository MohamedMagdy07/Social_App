import { groups } from '../../shared/db/memory.db.js';

export function getUserGroups(userId) {
  return groups
    .filter((g) => g.members.includes(userId))
    .map((g) => ({ id: g.id, name: g.name, membersCount: g.members.length }));
}

export function isMember(groupId, userId) {
  const group = groups.find((g) => g.id === groupId);
  return Boolean(group && group.members.includes(userId));
}
