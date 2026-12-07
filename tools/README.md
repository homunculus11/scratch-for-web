# Development tools

`serve.py` runs a small local HTTP server for the website preview:

```powershell
python tools/serve.py
```

Open `http://127.0.0.1:5173`. Stop the server with Ctrl+C. It serves
only root `index.html` and files below `css/` and `js/`; documentation,
agent-local files, Git metadata, and directory listings are not exposed.
The site has no build or dependency-install step.
