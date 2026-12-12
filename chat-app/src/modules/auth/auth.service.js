import jwt from 'jsonwebtoken';
import { config } from '../../config/index.js';
import { users } from '../../shared/db/memory.db.js';

export function login(email, password) {
  const normalized = String(email || '').trim().toLowerCase();
  const user = users.find((u) => u.email === normalized && u.password === password);
  if (!user) return null;

  const payload = { id: user.id, username: user.username, name: user.name };
  const token = jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
  return { token, user: payload };
}
