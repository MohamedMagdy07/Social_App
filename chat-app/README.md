# Chat frontend

This directory contains the browser client. The Express and Socket.IO backend in the repository root serves these files and handles authentication, friends, groups, and persisted messages.

From this directory, start the root backend with:

```bash
npm run dev
```

Then open `http://localhost:3000`. The client uses `/auth/login`, `/users/friends`, and `/chat/...` on the same origin. Socket.IO authenticates with the access token returned by login.
