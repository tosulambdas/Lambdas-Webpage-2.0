# Maintaining the site

Most updates mean editing one small file. You shouldn't need to touch any code.

| I want to... | Edit |
| --- | --- |
| [Add or change a member](#add-a-member) | `_members/` |
| [Add a class](#add-a-class) | `_classes/` |
| [Add a class reveal](#add-a-class-reveal) | `media/pages/` |
| [Update the eboard](#update-the-eboard) | `_data/eboard.yaml` |
| Change the rush questions | `_data/faq.yaml` |
| Add home page carousel photos | `images/carousel/`, named with the next number, e.g. `31.webp` |
| Change the site name, email or social links | `_config.yaml` (restart the site afterwards) |
| Change colors or fonts | `_styles/base/theme.scss` |
| [Change how something looks](#where-the-code-is) | `_includes/`, `_layouts/`, `_styles/` |

To preview, start the site (see `README.md`) and open http://localhost:4000.

## Add a member

1. Create `_members/<number><first initial><last name>.md`, e.g. `_members/99jdoe.md`:

   ```yaml
   ---
   number: 99
   fn: John
   ln: Doe
   mn:
   image: images/bros/99jdoe.webp
   group: kappa
   role: undergrad
   description: NICKNAME
   ethnicity: Filipino
   major:
   - Computer Science
   father: 42
   links:
     instagram: johndoe
     twitter:
     linkedin: john-doe
   ---
   ```

   - `group`: their class in lowercase, matching `group` in that class's `_classes/` file.
   - `role`: `undergrad`, `alumni` or `inactive`.
   - `father`: their big's number, or `0` if they have none.
   - `links`: usernames only, not full links.
   - Anything written below the last `---` shows on their page, like a bio.

2. Put their photo at the path in `image`.

3. With the Docker site running, make the small photo for the Uji tree:

   ```bash
   docker compose exec site sh _tools/uji-thumbs.sh
   ```

Their page, their class and the Uji tree all update on their own.

When someone graduates, change their `role` to `alumni`.

## Add a class

1. Create `_classes/<class>s.md`, e.g. `_classes/lambdas.md`:

   ```yaml
   ---
   title: Lambda Class
   nickname: Legendary Lambdas
   semester: SP27
   group: lambda
   order: 11
   photo: images/media/lambdas.webp
   educator: First "NICKNAME" Last
   assistant_educator: First "NICKNAME" Last
   song:
     title: Song Name
     artist: Artist
     spotify: 2yd0XI7g0BhAgY9GkpPClU
   motto: "The class motto."
   ---
   ```

   - `order`: one more than the class before.
   - `spotify`: the part of the song's link after `track/` and before any `?`.
   - Leave out `assistant_educator`, `song` or `motto` if there isn't one.
   - `theme` is optional, and only the Kappas have one. It replaces the round member photos with a special design from `_includes/themes/` and `_styles/themes/`.

2. Put the class photo at the path in `photo`.

The class page, the brothers page and the links between them are made for you.

## Add a class reveal

Create `media/pages/<class>s.md`:

```yaml
---
title: SP27 Lambda Class Reveal
layout: reveal
group: lambda
order: 11
description: "The latest class to cross into eternal brotherhood! Meet the Legendary Lambdas!"
video: Hp6hnACVAJg
educators:
  - member: 42
  - member: 53
probate_masters:
  - image: images/media/lambda/guest.webp
    caption: "Someone from another chapter"
---
```

- `video`: the YouTube id, the part of the link after `v=`.
- List people by member number, or with an `image` and `caption`.
- New members are listed for you. Their photos come from `images/media/<group>/<number>.webp`, or their portrait if that's missing.

It appears on the media page automatically.

## Update the eboard

Edit `_data/eboard.yaml`, and replace the photos in `images/eboard/`.

```yaml
- name: Justin Bailey
  position: President
  image: images/eboard/president.webp
  link: 48jbailey
```

- `link` is the name of their file in `_members/`, without `.md`.
- **Please don't put the educator on the eboard!**
- Update the president's email in `contact/index.md` too.

## Add a page to the menu

Give the page a `nav` section. It shows up in the header and on the home page:

```yaml
nav:
  order: 8
  tooltip: Shown when you hover
```

## Where the code is

| Folder | What's in it |
| --- | --- |
| `_layouts/` | The frame for each kind of page. All of them build on `base.html`. |
| `_includes/components/` | Reusable pieces: portrait, card, figure, button... |
| `_includes/layout/` | The header, footer and page head |
| `_styles/base/`, `layout/`, `components/` | Styles for the whole site, listed in `main.scss` |
| `_styles/pages/` | Styles for one kind of page |
| `_scripts/site/` | Scripts that run on every page |
| `_scripts/pages/` | Scripts for one kind of page |
| `_plugins/filters.rb` | Extra commands the templates use |
| `vendor/` in `_styles` and `_scripts` | Other people's code. Don't edit. |

To give a layout its own style or script, list it at the top of the layout. For example, `_layouts/rush.html` has:

```yaml
styles: [pages/rush]
scripts: [pages/rush]
```
