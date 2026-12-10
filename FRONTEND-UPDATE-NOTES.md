# PulseWorks AI frontend update

The frontend has been redesigned around the supplied reference: login/signup, workspace-aware task dashboard, task cards and filters, create/edit task modal, task detail panel, AI summary/Q&A panel, and workspace management.

## Workspace rules
- Each workspace creator is its workspace Admin.
- Admins can add users who already have PulseWorks accounts by email.
- A user can be a member of multiple workspaces.
- Workspace membership and roles are stored in `WsUserMap`.

## Run locally
1. Start MongoDB and configure the backend `.env` file using your own credentials.
2. In `backend`, run `npm install`, then `npm run dev` (or the start command in your package file).
3. In `frontend`, run `npm install`, then `npm run dev`.
4. Open the Vite URL shown in the terminal (normally http://localhost:5173).

The frontend expects the backend at `http://localhost:3000`.

## Backend changes included
- Workspace creator is recorded as the workspace Admin.
- Workspace listing returns `currentUserRole` for the signed-in user.
- Admin-only member addition and member listing endpoints.
- Workspace task creation validates membership.
- Shared workspace tasks are included in the task list.
- Task schema now stores priority and due date.
- Login response includes the user's MongoDB ID so workspace permissions can be resolved.

## Notes
- The frontend uses the existing `POST /api/workspaces/add`, `POST /api/workspaces/adduser/:workspaceId`, `GET /api/workspaces`, `GET /api/workspaces/:workspaceId/members`, and `POST /api/tasks/wsTask` APIs.
- The uploaded `.env`, `.git` history, and `node_modules` are intentionally not included in this updated archive. Recreate your local `.env` with rotated secrets; do not commit it.
