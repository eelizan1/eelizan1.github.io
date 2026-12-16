---
layout: page
title: Work
permalink: /work/
---

<p class="page-lede">Projects I've built, with write-ups where there is one.</p>

{% for p in site.data.projects %}{% include project-card.html project=p %}{% endfor %}
