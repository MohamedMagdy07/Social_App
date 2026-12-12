# Session Plan — Real-time Chat App with Socket.IO (Modular Monolith)

**Duration:** ~3 hours (180 min) including a 10-min break
**Level:** Students who already know Express, JWT and the modular monolith structure
**Outcome:** A working chat app with login, friends list, groups, private & group messages, online presence and typing indicator.

---

## Timeline

| # | Time | Duration | Phase | What you do |
|---|------|----------|-------|-------------|
| 1 | 0:00 – 0:15 | 15 min | **Why real-time?** | HTTP polling vs long-polling vs WebSocket. Why Socket.IO (rooms, acks, auto-reconnect, fallback). Live demo of the final app in 2 browsers. |
| 2 | 0:15 – 0:35 | 20 min | **Core concepts** | `io` vs `socket`, `emit` / `on`, `io.emit` vs `socket.broadcast.emit` vs `io.to(room)` vs `socket.to(room)`, rooms, acknowledgements, handshake middleware. Whiteboard the event map (below). |
| 3 | 0:35 – 0:55 | 20 min | **Combine httpServer + io** | `http.createServer(app)` → `initSocket(httpServer)` → `httpServer.listen()`. Explain why `app.listen()` breaks it. Build `shared/socket/index.js` with `initSocket` + `getIO`. |
| 4 | 0:55 – 1:15 | 20 min | **Socket auth** | Reuse `verifyToken` from the HTTP middleware in `socket.auth.js`. Client sends `io({ auth: { token } })`. Handle `connect_error`. Join personal room `user:<id>`. |
| 5 | 1:15 – 1:25 | 10 min | ☕ **Break** | |
| 6 | 1:25 – 1:45 | 20 min | **Module registry for sockets** | Each module exports `register<X>Socket(io, socket)`. `modules/index.js` lists routes + socket handlers. Shared layer never imports business logic. |
| 7 | 1:45 – 2:05 | 20 min | **Presence module** | Count connections per user (multi-tab!), notify friends on `presence:online` / `presence:offline`. |
| 8 | 2:05 – 2:35 | 30 min | **Chat module** | `private:send` & `group:send` with acks, validation (friendship / membership), save message, emit to rooms. History over HTTP (`GET /api/messages/...`). Typing indicator with `socket.to()`. |
| 9 | 2:35 – 2:50 | 15 min | **Frontend walkthrough** | `login.js` (store token) → `chat.js` (connect, render friends/groups, handle events, unread badges). Test with 2–3 browsers / incognito. |
| 10 | 2:50 – 3:00 | 10 min | **Wrap-up & homework** | Recap, Q&A, scaling note (Redis adapter for multiple instances), assign homework. |

---

## Event map (draw this on the board)

| Direction | Event | Payload | Room / target |
|---|---|---|---|
| C → S | `private:send` | `{ to, text }` + ack | — |
| S → C | `private:message` | message | `user:<to>` + `user:<from>` |
| C → S | `group:send` | `{ groupId, text }` + ack | — |
| S → C | `group:message` | message | `group:<groupId>` |
| C → S | `typing` | `{ to }` or `{ groupId }` | — |
| S → C | `typing` | `{ from, groupId? }` | `socket.to(...)` (everyone but sender) |
| S → C | `presence:online` / `presence:offline` | `{ userId }` | `user:<friendId>` for each friend |

---

## Setup tasks (before the session)

- [ ] Update your existing BE: change `app.listen()` → `http.createServer(app)` + `httpServer.listen()`
- [ ] `npm i socket.io` on the server
- [ ] Create `src/shared/socket` (`index.js`, `socket.auth.js`)
- [ ] Extract `verifyToken()` into the shared auth middleware so HTTP + sockets share it
- [ ] Prepare seed data: 4 users, friendships, 3 groups
- [ ] Copy the `public` folder (FE) and serve it with `express.static`
- [ ] Rehearse with 3 browser windows (normal, incognito, another browser)
- [ ] Have the starter branch (no socket code) and the final branch ready

## Live-coding tasks (during the session, in order)

1. [ ] `server.js`: http server + `initSocket(httpServer, handlers)`
2. [ ] `shared/socket/index.js`: create `Server`, CORS, `io.use(socketAuth)`, personal room, loop over module handlers, `getIO()`
3. [ ] `shared/socket/socket.auth.js`: verify `handshake.auth.token`, set `socket.user`
4. [ ] `modules/index.js`: `moduleRoutes` + `moduleSocketHandlers`
5. [ ] `modules/presence/`: service (connection counter) + socket (notify friends)
6. [ ] `modules/chat/chat.service.js`: `saveMessage`, `getHistory`, conversation ids
7. [ ] `modules/chat/chat.socket.js`: join group rooms, `private:send`, `group:send`, `typing`
8. [ ] `modules/chat/chat.routes.js`: history endpoints with friendship / membership checks
9. [ ] FE: connect with token, render lists, send/receive, presence dots, typing, unread badges
10. [ ] Test: private chat, group chat, multi-tab same user, logout/offline, invalid token

## Common pitfalls to show students

- Calling `app.listen()` instead of `httpServer.listen()` → `/socket.io/socket.io.js` returns 404.
- Using `io.emit` for private messages → everyone receives them.
- Trusting `from` sent by the client → always use `socket.user` from the handshake.
- Forgetting multi-tab → user marked offline when only one tab closes.
- Rendering message text with `innerHTML` → XSS.

## Homework

1. Persist messages in your real DB (replace `memory.db.js` with a repository).
2. Add "seen" receipts (`message:seen` event).
3. Create group from the UI (HTTP `POST /api/groups`) and use `getIO()` to make members' sockets join the new room live.
4. Bonus: run 2 instances with `@socket.io/redis-adapter`.
