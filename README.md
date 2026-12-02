# To-Do List App

A responsive task manager for Pynexia Web Development Week 1. You can add tasks, view them in the list, rename them, mark them complete or reopen them, and delete them. The list and completion count update immediately.

## Run locally

To try the interface, open `index.html` in a browser. For consistent storage behavior, serve the project over HTTP. If Python is installed, run this from the project root:

```sh
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). The app has no runtime dependencies or build step.

## Stack and structure

| File | Responsibility |
| --- | --- |
| `index.html` | Semantic HTML for the form, task list, and status messages |
| `styles.css` | Responsive layout, typography, and completion, hover, and focus states |
| `script.js` | Task state, DOM rendering, event handling, validation, and storage |

Each task is stored as a record with an `id`, `title`, and `done` flag. The JavaScript restores the list from `window.localStorage` when the page loads and saves it after each change. Task names are rendered as text. Tasks are scoped to the current browser profile and site origin.

## Verify the main flows

1. Add a task and confirm it appears in the list.
2. Edit the title, save, and check that the new title appears.
3. Mark the task complete and confirm the completion count updates.
4. Refresh and confirm that the title and completed state are restored.
5. Reopen the task, then delete it. Refresh and confirm it stays deleted.
6. Resize the browser to a narrow window and check that the controls wrap and stay usable.
