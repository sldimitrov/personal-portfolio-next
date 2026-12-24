# Plan: write blog posts in Sveltia CMS

**Goal:** open `/admin/` on the site, write a post in a visual editor, save, and see it live after the redeploy. No code editing, server or database.

**Status:** plan only. Nothing is built or tested yet.

## How it will work

```
/admin/  ->  Sveltia editor  ->  commit to GitHub (main)  ->  redeploy  ->  live post
```

Posts stay as Markdown files in `content/blog/`, and their URLs don't change.

## Decisions for you

| # | Question | My suggestion |
|---|---|---|
| 1 | What should be editable first? | Blog only. Add projects and courses once you like the editor. |
| 2 | How do you sign in? | A GitHub token limited to this repo. No login service to run. |
| 3 | What happens on save? | It commits straight to `main`. A **Draft** switch, on by default for new posts, keeps unfinished posts off the site. |
| 4 | What about the two posts in `content/future-blog/`? | Move them into the blog as drafts, so you can publish them from the panel. They are dated 3 and 5 December 2026, which have passed. |

Drafts are hidden from the site, but anyone who can see the GitHub repo can read them.

## Build steps

Work on a new branch, `blog-cms`, from `main`. `AGENTS.md` says to branch from `dev`, but `dev` is 51 commits behind `main`. The unfinished image compressor work stays on its own branch.

### 1. Add the editor
- `public/admin/index.html`: the small page that loads Sveltia, marked `noindex`. `robots.ts` already blocks `/admin`.
- `public/admin/config.yml`: the settings below.
- `next.config.ts`: redirect `/admin` to `/admin/index.html`, because Next.js doesn't serve a folder's index file by itself.

### 2. Configure the blog form

| Field | Notes |
|---|---|
| Title | Required |
| Date | Defaults to today; used in the filename |
| Draft | On by default for new posts |
| Excerpt | Optional; the first paragraph is used if empty |
| Body | Visual editor with a raw Markdown mode, code blocks, tables and images |

Draft config, to be checked in step 5:

```yaml
backend:
  name: github
  repo: sldimitrov/tesla_academy
  branch: main
  auth_methods: [token]

media_folder: /public/images/blog
public_folder: /images/blog

media_libraries:
  all:
    slugify_filename: true
    transformations:
      raster_image: { format: webp, quality: 85, width: 2048, height: 2048 }

slug:
  encoding: ascii
  clean_accents: true

output:
  omit_empty_optional_fields: true

collections:
  - name: blog
    label: Blog posts
    label_singular: Blog post
    folder: /content/blog
    slug: "{{year}}-{{month}}-{{day}}-{{slug}}"
    fields:
      - { name: title, label: Title, widget: string }
      - { name: date, label: Date, widget: datetime, type: date, default: "{{now}}" }
      - { name: draft, label: Draft, widget: boolean, default: true, required: false }
      - { name: excerpt, label: Excerpt, widget: text, required: false }
      - name: body
        label: Body
        widget: richtext
        editor_components: [code-block, image, table]
```

### 3. Prepare the existing posts
- Move each title from the `# Heading` line into a `title` setting, and add `date` and `draft: false`. Without an explicit value, the panel would treat old posts as drafts because of the default.
- Bring in the two `future-blog` posts with `draft: true`.
- Move `content/blog/README.md` to `content/README.md` so it doesn't show up as a post, and rewrite it for the new workflow. Update the references to it in `AGENTS.md` and `posts.ts`.

### 4. Make the site read what Sveltia writes
`src/lib/posts.ts` only understands one-line settings. A multi-line excerpt or some quoted titles would come out wrong. Replace that small parser with the `yaml` package, used only at build time, and add tests for:
- titles containing colons, quotes and apostrophes
- multi-line and empty excerpts
- `draft: true` and `draft: false`
- plain dates such as `2026-12-24`
- older files with no settings block

### 5. Test locally before going live
Sveltia can edit the local folder directly, with no token. This needs Chrome, Edge or Brave.

1. Run the site and open `http://localhost:3000/admin/index.html`.
2. Choose **Work with Local Repository** and pick the project folder.
3. Create a post with headings, a code block with a language, a table, a link and a pasted image.
4. Check the post page, blog list, sitemap and mobile layout.
5. Open and save an old post, then review the diff. Sveltia may tidy Markdown, such as changing `*italic*` to `_italic_`.
6. Confirm that a draft appears in `npm run dev` but not in a production build.
7. Run tests, lint and the production build.

### 6. Go live
1. Merge to `main` and wait for the deploy.
2. **You:** open `/admin/`, click **Sign In with Token**, and create a fine-grained token for this repo only, with **Contents: Read and write**. Never put it in the code or in chat.
3. Publish one real post, then try the panel on your phone.

## Risks

| Risk | What we do about it |
|---|---|
| The token sits in your browser's storage | Limit it to this repo, set an expiry date, and don't sign in on shared computers |
| Sveltia loads from a public CDN, so a bad release could reach the panel | Pin it to major version 5. Its docs prefer no pin, but this avoids surprise breaking changes. |
| `main` may have branch protection that blocks direct saves | Check before going live. I couldn't: the GitHub CLI login on this computer has expired. |
| The site may not redeploy on each push | Confirm in your hosting dashboard. The code suggests Vercel but doesn't prove it. |
| The editor preview won't match the site | Fine to start with; we can add your site's styles later |

**To undo it:** delete `public/admin/` and the redirect. Your posts remain normal Markdown files.

## Done when
- You can create, edit, draft and publish a post without opening the code.
- Pasted images and code blocks look right on the live site.
- All four existing post URLs still work.
- Tests, lint and the production build pass.

## Later, if you want it
- **Projects and courses:** move `projects.ts` and `courses.ts` to JSON and add forms for them.
- **Preview styling:** make the editor preview look like the site.

## Sources
- [Rich text editor](https://sveltiacms.app/en/docs/fields/richtext)
- [Filenames](https://sveltiacms.app/en/docs/collections/entries/slugs)
- [GitHub sign-in](https://sveltiacms.app/en/docs/backends/github)
- [Local editing](https://sveltiacms.app/en/docs/workflows/local)
- [Markdown output](https://sveltiacms.app/en/docs/data-output/markdown)
- [Deployments](https://sveltiacms.app/en/docs/deployments)
