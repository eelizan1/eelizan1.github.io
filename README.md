# eelizan1.github.io

Personal freelance site with a blog, built with Jekyll and hosted on GitHub Pages.

## Site structure

- `/` home page: hero, about, services, selected work, latest posts, contact (`_layouts/landing.html`, about text in `index.md`)
- `/work/` all projects (`work.md`)
- `/blog/` all posts (`blog/index.html`); posts live at `/blog/YYYY/MM/DD/slug/`, feed at `/blog/feed.xml`
- `/about/` longer about page (`about.md`)

## Edit content

- Services: `_data/services.yml`
- Projects: `_data/projects.yml` (`writeup:` links a project to its blog post, `link:` to a live site)
- Tagline, title, and optional contact email: `_config.yml` (uncomment `email:` to show an Email button)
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

Site title, description and links live in `_config.yml`. The theme is
[minima](https://github.com/jekyll/minima); edit the `about.md` page or the
`minima:` settings in `_config.yml` to adjust it.

## Screenshots and figures

Two helpers live in `_includes/`:

- `{% include screenshot.html title="Orders table" caption="..." %}` draws a placeholder box.
  Add `src="/assets/images/juniper/orders.png"` once the image exists and it shows the image instead.
- `{% include figure.html src="/assets/images/juniper/diagram.png" caption="..." %}` for diagrams.

Posts can also set `subtitle`, `eyebrow` and `reading_time` in their front matter.
