---
title: Home
layout: home
---

Lambda Phi Epsilon is an Asian Interest, but not Asian-exclusive social fraternity dedicated to fostering leadership, academic excellence, and a strong sense of community among its members. With a rich history and commitment to multiculturalism, Lambda Phi Epsilon empowers individuals to thrive in a supportive brotherhood that values personal growth, cultural awareness, and lifelong connections.

{% include components/counters.html backgrounds=16 %}

{% include components/section.html %}

<h1 style="color: var(--text); text-align: center;">Learn More!</h1>

{% capture text %}

At Lambda Phi Epsilon International Fraternity Inc., our bonds of eternal brotherhood extend far beyond the college years. Our diverse membership, united by shared interests, values, and ideals, forms a lifelong connection. Rooted in high moral standards, each brother aspires to reach their fullest potential, collectively working towards the common goal of shaping a brighter future. 

{%
  include components/button.html
  link="brothers"
  text="Meet the Brothers"
  style="bare"
%}

{% endcapture %}

{%
  include components/feature.html
  image="images/homepage_gallery/brothers.webp"
  link="brothers"
  title="Brothers"
  text=text
%}

{% capture text %}

What happens day to day with the lambdas? Our media team works nonstop to provide all the updates for you to follow along our journey of constant improvement and excellence! We also have archieves of our past reveals!

{%
  include components/button.html
  link="media"
  text="View our latest social posts and past reveals!"
  flip=true
  style="bare"
%}

{% endcapture %}

{%
  include components/feature.html
  image="images/homepage_gallery/media.webp"
  link="media"
  title="Media"
  flip=true
  text=text
%}

{% capture text %}

See how our brotherhood is connected through generations on our Uji, where legacy and family come together.

{%
  include components/button.html
  link="ujis"
  text="View our Ujis!!"
  style="bare"
%}

{% endcapture %}

{%
  include components/feature.html
  image="images/homepage_gallery/blog.webp"
  link="ujis"
  title="Our Ujis"
  text=text
%}