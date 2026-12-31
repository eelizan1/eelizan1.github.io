---
layout: page
title: Client work
permalink: /work/
lede: Projects I've built, with write-ups where there is one.
---

<div class="grid gap-8">
{% for p in site.data.projects %}{% include project-card.html project=p %}{% endfor %}
</div>
