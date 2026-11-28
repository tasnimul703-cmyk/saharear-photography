# Resume Prompt

Starts a fresh Claude session (either account) exactly where the last one stopped.

Two ways to use it:
- **A. Project instructions installed** (see "Project instructions" below): just write `proceed`.
- **B. No Project instructions:** paste the block under "Paste-in prompt".

---

## Paste-in prompt

Repo: `tasnimul703-cmyk/saharear-photography` (https://github.com/tasnimul703-cmyk/saharear-photography). Resume the project:

1. **Get the repo.** Clone it if the workspace has no copy, otherwise run `git pull --ff-only origin main`. If the pull fails (diverged history), stop and tell me. Never force-push or merge blindly.
2. **Check push access before any work.** Set a git identity if none exists, then run `git push --dry-run origin main`. If it fails with an auth error, ask me for a short-lived fine-grained token (this repo only, Contents: Read and write) and set it up. If I have none, say plainly that the session is read-only and hand me patches instead.
3. **Read** `project.md` and `personas/instructions.md` fully, then run `git log --oneline -10`. If git log and the tracker disagree, git log + tracker win over anyone's memory.
4. **Report in Bengali, short:** current phase, last completed task ID, the next micro-task, the persona that owns it, and whether it needs Effort: High (see instructions.md). If it needs High, tell me to switch before starting; otherwise begin the task.

Then follow every rule in `personas/instructions.md`.

---

## Security rules

- A token never goes into the repo, a commit, `project.md`, memory, or Project instructions. It lives only in `~/.git-credentials` of that session's workspace, which is wiped between sessions.
- Before every commit, check `git status` shows only the intended files.
- At the end of the session, remind me to revoke the token.

## Project instructions (paste once per Claude account's Project)

> Repo: `tasnimul703-cmyk/saharear-photography`. At the start of every chat in this Project, before anything else, follow `docs/resume.md` in that repo: clone or pull, check push access, read `project.md` and `personas/instructions.md`, report phase and next task. If I write only "proceed", do exactly that and continue with the next micro-task. Chat with me in Bengali; all files in English.

Limits: Project instructions cannot hold a token and cannot give push access by themselves. Each new session needs a fresh token (or a patch) for pushing.
