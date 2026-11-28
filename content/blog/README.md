# Writing a blog post

Each post is one `.mdx` file in this folder. The file name becomes the address:
`missed-lessons.mdx` is published at `musios.io/blog/missed-lessons`, so use
lowercase words joined by hyphens, and don't rename a file after it's live.

`example-post.mdx` shows everything below in use. It's a draft, so it only
appears while running `npm run dev` (at <http://localhost:3000/blog/example-post>).

## 1. The details block

Every post starts with this block between `---` lines:

```yaml
---
title: How to handle missed lessons without losing students
description: One or two sentences shown under the title, in search results and in link previews. Aim for 120–160 characters.
date: 2027-01-15
updated: 2027-03-02   # optional, when you revise a post meaningfully
author: chris         # optional, defaults to chris (authors are in lib/blog.ts)
tags: [Studio policy, Cancellations]   # optional
image: /assets/blog/missed-lessons.png # optional picture at the top of the post
imageAlt: What the picture shows       # describe it if you use one
draft: true           # remove (or set to false) to publish
---
```

The build stops with a clear message if `title`, `description` or `date` is
missing, so a broken post can't go live.

## 2. Writing

Write in normal Markdown:

- `## Section heading` and `### Smaller heading`. Don't use a single `#`: the
  title is already the page's main heading.
- `**bold**`, `*italic*`, `[a link](/studio-policy-template)` for pages on this
  site or `[a link](https://example.com)` for other sites (those open in a new tab).
- Lists with `-` or `1.`, quotes with `>`, tables with `|` columns.
- Pictures: `![What the picture shows](/assets/blog/file-name.png)`, with the
  file in `public/assets/blog/`.

And these extras, written like HTML tags:

```mdx
<Callout type="tip" title="Optional title">
A highlighted aside. type is tip, note or warning.
</Callout>

<PhoneShot name="practice" caption="A student's practice list in MusiOS" />

<SignupBox />
```

`PhoneShot` uses the app screenshots already in `public/assets/landing/`
(`practice`, `schedule`, `payments`, `policy`, `messages`, `files-open`,
`student-practice`, `student-pay`, ...). `SignupBox` adds the closed beta
sign-up; the end of every post already has one, so use it at most once in the
middle of a long post.

## 3. Previewing and publishing

1. Keep `draft: true` while writing and preview with `npm run dev`.
2. When it's ready, set the real `date`, remove `draft: true`, then build and
   deploy as usual.
3. Publishing adds the post to `/blog`, the sitemap and the RSS feed
   (`/blog/feed.xml`), and creates its link-preview image automatically. The
   Blog links in the menu and footer appear once the first post is published.
4. In Google Search Console, paste the post's address into URL inspection and
   click "Request indexing".
