# Aashish Lama

Personal site: plain HTML, CSS and JavaScript, with no build step.

Live: https://aashishlamaz.github.io/portfolio/

- **Change the colour:** edit `--brand` in `assets/brand.css`.
- **Add a project, Marsaic product, tool, blog post or video:** edit `assets/projects.json`. A project with an `image` shows as a large picture card.
- **Code section:** edit `code` in `assets/projects.json`. New public repositories also appear once they have a description on GitHub, unless listed in `hiddenRepos`. The list of changes comes from GitHub automatically.

Preview it locally, then open http://localhost:8000:

```bash
python3 -m http.server 8000
```

The `sales-dashboard` folder is the built version of https://github.com/aashishlamaz/sales-dashboard. To update it, run `npm run build` there and replace this folder with its `dist` folder.
