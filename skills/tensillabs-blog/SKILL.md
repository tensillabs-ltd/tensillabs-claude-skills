---
name: tensillabs-blog
description: >-
  Write, check and publish posts for the TensilLabs blog (tensillabs.com/blog):
  topic choice, search intent, research with sources, the post's front matter,
  structure, FAQs, internal links and the publish checklist. Use when asked for
  a blog post, article, guide, "write about…", SEO content, or to update an
  existing TensilLabs post.
---

# TensilLabs blog

The blog is "TensilLabs Blog: Running a Business in Nigeria": practical writing for Nigerian and African business owners and managers on HR, projects, time, teamwork and choosing business software, **checked against the source**. It earns trust and search traffic first; the product comes second.

Load `tensillabs-brand` (voice) and `tensillabs-facts` (claims) before writing.

## 1. Pick the topic

- One post answers one question a business owner or manager actually searches, such as "how to track staff attendance without a fingerprint machine" or "HR software vs payroll software".
- Check demand and wording: Google search suggestions and "People also ask", Google Trends set to Nigeria, and what already ranks. Write the post that is clearly more useful than the top three results.
- Check it isn't already covered: read the existing posts on tensillabs.com/blog. Update an old post rather than write a near-copy.
- Never pick a topic only to push a feature. If TensilLabs is not the right answer for some readers, say so.

## 2. Research

- Every fact, law, rate, price or statistic needs a source you opened today: government and regulator sites (FIRS, PenCom, Nigerian labour law, NBS), the vendor's own pages for competitors, or reputable reports. Put each source in the `sources` list.
- Never invent numbers, quotes, customers or case studies. If a number doesn't exist, write around it.
- Laws and rates change: write the date you checked into your notes and recheck before publishing.

## 3. Write

- **Answer first.** The first paragraph answers the question in one or two sentences, in bold if it's the direct answer. Then the detail.
- **Structure:** H2s phrased as the questions people ask; short paragraphs; lists and tables where they help; one idea per section. 1,200 to 2,000 words unless the question needs less.
- **Local and specific:** naira figures, Nigerian job titles and situations (resumption in January, leave over December, staff on WhatsApp), Lagos time.
- **Fair:** where a tool, a spreadsheet or an accountant is the better fit, say it.
- **Product mention:** at most one natural section or paragraph on how TensilLabs handles this, plus the end call to action. Only live features (`tensillabs-facts`). Payroll, PAYE and pension are not features: say so plainly if relevant.
- Voice: plain British English, "you" and "your team", no jargon, no hype, no em dashes.

## 4. The post file

Posts are Markdown files with YAML front matter in the TensilLabs app repo (private), at `apps/www/content/blog/<slug>.md`. The slug is short, lowercase, hyphenated and matches the search phrase.

```yaml
---
title: "Question-style title people would click, in sentence case"
seoTitle: "Shorter Title For Search Results (under 60 characters)"
description: "One or two sentences, 140 to 160 characters, with the answer and the search phrase."
dek: "One line under the title that makes them want to read on."
published: 2026-12-22
updated: 2026-12-22          # only when changing an existing post
category: HR                  # free text; existing: HR, Attendance, Choosing software. Reuse one where it fits
tags: [HR, Leave, Small business]
accent: brand                 # brand, grape, sea or green
coverWord: "Two words"        # short word or pair shown on the generated cover
coverAlt: "What the cover shows, for screen readers"
featured: false
related: [existing-slug-one, existing-slug-two]
takeaways:
  - "Four to six one-sentence answers a skimmer can take away."
faqs:
  - q: "A real question people ask"
    a: "A direct two to three sentence answer."
sources:
  - label: "Name of the document or page, publisher"
    url: "https://..."
---
```

- `author` is left out (it defaults to the TensilLabs Editorial Team). Required: title, description, dek, published, category, coverAlt, coverWord.
- `related` must use slugs that exist.
- 3 to 6 FAQs, written as real questions. One must be about TensilLabs only if it's natural (for example "Does TensilLabs do X?" with an honest answer).
- Internal links: link 2 to 4 other TensilLabs posts or pages (pricing, a world page) where they genuinely help.

## 5. Before publishing

- [ ] The first paragraph answers the title's question.
- [ ] Every number and law has a source opened today, listed in `sources`.
- [ ] Every TensilLabs claim matches `tensillabs-facts` and the live site; prices checked on tensillabs.com/pricing today.
- [ ] No payment-pain angle (declined cards, exchange rates).
- [ ] Brand voice check (`tensillabs-brand`), British spelling, no em dashes. Run a humanizer pass (`ig-human` or `content-humanizer` if installed).
- [ ] Title, seoTitle and description fit their limits and include the search phrase naturally.
- [ ] `related` slugs exist; internal links work.
- [ ] In the app repo, the site builds (`pnpm --filter www build`) and the post page renders.
- [ ] Emeka has approved the post. Commit to `dev` and push; the site goes live when it is deployed.

## 6. After publishing

Share it through `tensillabs-social` (a LinkedIn post and an X post, and a carousel if the post has a list), only as the content calendar allows.
