---
title: Brothers
layout: brothers
nav:
  order: 2
  tooltip: Meet the brothers of LPhiE
---

{:.center}
# {% include components/icon.html icon="fa-solid fa-users" %}2026-2027 Executive Board
{:.center}
{% include components/section.html %}

{% include components/eboard.html %}

{:.center}

<h2>Looking for a specific class?</h2>

{% assign classes = site.classes | sort: "order" %}

{% capture content %}
{:.small-text}
{% for class in classes %}{% capture caption %}{{ class.title }} - {{ class.nickname }}{% endcapture %}
{% include components/figure.html image=class.photo caption=caption link=class.url %}
{% endfor %}
{% endcapture %}

{% include components/grid.html style="square" content=content %}

{% for class in classes %}
{% include components/class.html class=class %}
{% include components/section.html %}
{% endfor %}
