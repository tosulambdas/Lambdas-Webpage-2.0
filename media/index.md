---
title: Media
nav:
  order: 5
  tooltip: Check out our highlights!
---

# {% include components/icon.html icon="fa-solid fa-wrench" %}Media

Lambda Phi Epsilon is not just a fraternity; We are also involved in all sotrs of campus events. From organizing events to rolling up our sleeves for community service, we're all about making a positive impact.

And guess what? We're not just about the traditional handshake; we've got a buzzing social media scene too! Dive into our Instagram to see the real, unfiltered moments of Lambda Phi Epsilon life. It's not just posts and hashtags; it's a virtual extension of the warm and welcoming vibe you'll find within our fraternity.

{% include components/section.html %}

<!-- LightWidget WIDGET --><script src="https://cdn.lightwidget.com/widgets/lightwidget.js"></script><iframe src="//lightwidget.com/widgets/9f26e324dc9657ce8652b30f6db4c6ff.html" scrolling="no" allowtransparency="true" class="lightwidget-widget" style="width:100%;border:0;overflow:hidden;"></iframe>

{% include components/section.html %}

## Reveals

{% assign reveals = site.pages | where: "layout", "reveal" | sort: "order" | reverse %}
{% for reveal in reveals %}{% assign class = site.classes | where: "group", reveal.group | first %}
{% capture title %}{{ class.title }} Reveal{% endcapture %}{% capture subtitle %}Watch the reveal of the {{ class.semester }} {{ class.title }}!{% endcapture %}
{% include components/card.html title=title subtitle=subtitle image=class.photo link=reveal.url description=reveal.description %}
{% endfor %}

{% include components/section.html %}
