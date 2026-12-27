---
title: Design By Faizi
type: Website
description: The portfolio you are on, designed as a two-ink print job. Rose is the design plate, black is the code plate.
image: /img/designbyfaizi-logo.svg
cover: /uploads/projects/designbyfaizi-showcase.jpg
emblem:
  logo: /img/designbyfaizi-logo.svg
  style: print
url: https://designbyfaizi.com
github_url: https://github.com/designbyfaizi/designbyfaizi
role: Design and development
tags:
  - Frontend
  - Vue.js
  - Nuxt
  - Tailwind CSS
  - shadcn-vue
  - Motion
date: 2025-01-01
highlights:
  - title: Two inks
    text: Everything is printed in rose and black on paper, down to the crop marks and the slightly misaligned plates.
  - title: Paper and Ink
    text: A light and a dark theme. Switching between them spreads out from the button.
  - title: Prerendered
    text: Every page is built ahead of time and compressed, so the server only has to hand it over.
  - title: Edited in the browser
    text: The text and pictures are files in the repository, edited through a Git-based CMS.
gallery:
  - image: /uploads/projects/designbyfaizi-paper.jpg
    caption: The home page in Paper
  - image: /uploads/projects/designbyfaizi-art.jpg
    caption: The ink drawer
  - image: /uploads/projects/designbyfaizi-journal.jpg
    caption: A journal post
---

I started this site in December 2022 and have rebuilt it several times since. This version treats it as a print job with two inks: rose is the design plate, black is the code plate.

## The print idea

Sections are numbered like sheets, headlines carry a second plate that sits slightly out of register, and pages change like paper going through a press. All of it respects the reduced motion setting, and the pages are complete without JavaScript.

## How it is built

It is a Nuxt app styled with Tailwind CSS and shadcn-vue, and animated with Motion. The content lives as Markdown and YAML next to the code, and Sveltia CMS gives me a friendly editor for it. Bun runs the build and a small Docker container serves the result.

The longer version of the story is in [the first journal post](/blog/hello-world).
