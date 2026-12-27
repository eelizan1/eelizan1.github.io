# eelizan1.github.io

Personal freelance site with a blog, built with Jekyll and hosted on GitHub Pages.

## Site structure

- `/` home page: hero, about, services, selected work (`index.md`)
- `/about/` intro, education, experience, skills, how I work (`about.md`)
- `/work/` all projects (`work.md`)
- `/blog/` all posts (`blog/index.html`); posts live at `/blog/YYYY/MM/DD/slug/`, feed at `/blog/feed.xml`
- `/contact/` (`contact.md`)

## Edit content

None of this needs Node:

- Hero heading and the three labels around the photo: front matter of `index.md`
- Services: `_data/services.yml` (`icon:` is `workflow`, `bot` or `app-window`)
- Projects: `_data/projects.yml` (`writeup:` links a project to its blog post, `link:` to a live site, `image:` adds a picture)
- Experience, education and skills: `_data/experience.yml`, `_data/education.yml`, `_data/skills.yml`
- Tagline, title and contact details: `_config.yml`
- Old post URLs: add `redirect_from:` to a post's front matter

## Hosting

Every push to `main` rebuilds the site. Every push to `main` rebuilds and
publishes the site automatically (Settings > Pages > Source: "Deploy from a branch", `main`, `/ (root)`).

## Add a new post

1. Create a file in `_posts/` named `YYYY-MM-DD-short-title.md`, for example
   `_posts/2027-01-05-juniper-architecture.md`. The date in the filename is the
   post date, and the rest becomes the URL slug.
2. Start the file with front matter:

   ```markdown
   ---
   layout: post
   title: "Your post title"
   date: 2027-01-05 09:00:00 -0500
   categories: projects
   tags: [juniper]
   ---

   Write the post in Markdown here.
   ```

3. Commit and push to `main`. The site updates in a minute or two. You can watch
   progress under the repo's Actions tab.

You can also do all of this in the browser: on GitHub, open `_posts/`, click
"Add file" > "Create new file", name it, paste the front matter, and commit.

### Tips

- Images: put them in `assets/images/` and reference them as
  `![alt text]({{ "/assets/images/file.png" | relative_url }})`.
- Drafts: put unfinished posts in `_drafts/` (no date in the filename). They
  are not published.
- A post dated in the future will not show until that date.

## Preview locally (optional)

Needs Ruby installed.

```bash
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000.

## Change the look

The design is built from [shadcn/ui](https://ui.shadcn.com) React components in `ui/`. They render
once, at build time, to the Jekyll templates and `assets/site.css`, so the live site ships no React
and GitHub Pages builds it as before. The generated files are committed: `_layouts/*.html`,
`_includes/{contact-list,post-list,project-card}.html`, `assets/site.css` and `assets/fonts/`.
Edit the source in `ui/src`, not those files.

```bash
cd ui
npm install
npm run build
```

- Colors, fonts and post styles: `ui/src/site.css`
- Page templates: `ui/src/templates/`
- Add another shadcn/ui component: `npx shadcn@latest add <name>` from `ui/`

Run the build too if you use a new Tailwind class in a page, and commit the result.

## Screenshots and figures

Two helpers live in `_includes/`:

- `{% include screenshot.html title="Orders table" caption="..." %}` draws a placeholder box.
  Add `src="/assets/images/juniper/orders.png"` once the image exists and it shows the image instead.
- `{% include figure.html src="/assets/images/juniper/diagram.png" caption="..." %}` for diagrams.

Posts can also set `subtitle`, `eyebrow` and `reading_time` in their front matter.
