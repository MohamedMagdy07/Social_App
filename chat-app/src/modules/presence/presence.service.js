const connections = new Map();

export function addConnection(userId) {
  const count = (connections.get(userId) || 0) + 1;
  connections.set(userId, count);
  return count === 1;
}

export function removeConnection(userId) {
  const count = (connections.get(userId) || 1) - 1;
  if (count <= 0) {
    connections.delete(userId);
    return true;
  }
  connections.set(userId, count);
  return false;
}

export function isOnline(userId) {
  return connections.has(userId);
}
