Mike Byrne — Philadelphia Real Estate Portfolio (Static Site)

Live site: https://jason-futuresense.github.io/mike-byrne-portfolio-website/index.html

This is a lightweight static site (no build tools) hosted on GitHub Pages. It has:

Home page (index.html): hero image + map + featured content + hamburger menu (right-side drawer)

Property List / Directory (properties.html): organized by neighborhood, clickable addresses

Property gallery pages (/properties/<slug>.html): grid gallery + lightbox with looping arrows, sticky header, and a Back button that returns to where you came from.

Folder / file map (what matters)

Top-level

index.html — home page

properties.html — property list (directory)

styles.css — site styles

site.js — core page logic: featured carousel, gallery grid + lightbox, responsive images, “Back” behavior

nav.js — hamburger menu / right-side drawer

map.js — Leaflet map setup

data/properties.js — single source of truth for properties (metadata, links, images)

Assets

assets/hero.png — home hero background

assets/redfin-r.png — Redfin icon

assets/properties/<property-folder>/... — property photos (WebP, multiple sizes)

Property pages

properties/2139-bainbridge.html — example property gallery page (pattern to copy for new properties)

The “source of truth”: data/properties.js

All properties live in one array: BYRNE_PROPERTIES.

Each property object includes:

id — unique ID

address — shown in the directory + gallery

neighborhood — used to group in Property List

status, beds, baths, sqft — shown in the gallery header

icon — currently used for the Redfin “R”

galleryPage — path to the gallery HTML (ex: "properties/2139-bainbridge.html")

images — array of image “base names” (ex: "1", "2", …)

Important: the image array values match the filenames in the property asset folder.

Image system (how it works today)

For property photos we use responsive WebP at 3 sizes:

*-900.webp (mobile / small)

*-1600.webp (most desktops)

*-2200.webp (large screens / retina)

Example for photo 7:

7-900.webp

7-1600.webp

7-2200.webp

site.js builds srcset automatically from the base number in properties.js, so you only list "7" once — it loads the right file depending on device.

Your current 2139 folder: assets/properties/2139-bainbridge/

How to add a NEW property (end-to-end)
Step A — Create the property gallery page

Copy an existing gallery page:

Copy properties/2139-bainbridge.html

Rename it to your new slug:

Example: properties/2529-seltzer.html

Inside that HTML, update the property lookup to use the new id (or slug logic if present).

The pattern in the template is already set up to “find the property” from BYRNE_PROPERTIES.

Step B — Add the property entry in data/properties.js

Add a new object like:

{
  id: "2529-seltzer",
  address: "2529 W Seltzer St",
  neighborhood: "Point Breeze", // or whatever you want to group by
  status: "For Sale",
  beds: 3,
  baths: 2,
  sqft: "1,850",
  icon: "assets/redfin-r.png",
  galleryPage: "properties/2529-seltzer.html",
  images: ["1","2","3","4"] // base names only
}

Step C — Add photos in assets

Create a folder:

assets/properties/2529-seltzer/

Put images in there using the naming scheme:

1-900.webp, 1-1600.webp, 1-2200.webp

2-900.webp, 2-1600.webp, 2-2200.webp

etc.

Step D — Confirm navigation works automatically

properties.html builds the directory from BYRNE_PROPERTIES

Hamburger menu pulls from the same data

Clicking address opens the gallery page

How to add / replace photos for an EXISTING property

Example: 2139 Bainbridge

Put new files into:

assets/properties/2139-bainbridge/

Use the same naming:

Next photo after 39 would be:

40-900.webp, 40-1600.webp, 40-2200.webp

Update images in data/properties.js:

Add "40" to the images array

That’s it — grid + lightbox will include it automatically.

Gallery behavior (what’s already built)

Grid layout on the property page (no arrows in the grid view)

Clicking an image opens a lightbox:

Grey overlay dims background

Click outside image closes

X closes

Left/right arrows navigate

Navigation loops (last → first, first → last)

Gallery page has a sticky header (address + icon) and a Back control:

Back returns you to where you came from (Home vs Property List)

Home hero top bar behavior

Black top bar stays fixed on scroll

Clicking “MIKE BYRNE.” scrolls to the top

Hamburger opens the right-side navigation drawer

Hero image sits underneath as a background section

(If you ever want to change the hero image: replace assets/hero.png with the same filename, or update the reference in the CSS if it’s pointed elsewhere.)

Updating the live site (GitHub Desktop workflow)

Open GitHub Desktop

Make sure you’re on the repo: mike-byrne-portfolio-website

Copy your updated project files into the local repo folder (overwrite)

GitHub Desktop will show “changed files”

Add a commit message (ex: “Add 2529 Seltzer property + photos”)

Commit to main

Push origin

GitHub Pages will update automatically from main / (root) (as set in Settings → Pages).

If you enable Branch Protection (important!)

If you turn on branch protection requiring PRs:

You may not be able to push directly to main

Instead you’ll:

Create a new branch in GitHub Desktop

Push the branch

Open a Pull Request on GitHub

Approve + merge

Recommendation: Only enable branch protection if you want the extra safety. It’s optional.

Testing checklist (before you push)
Desktop

Home loads, hero top bar sticks on scroll

Hamburger opens/closes

Map loads

Property List shows neighborhoods and links work

Gallery: grid loads quickly, lightbox opens, arrows loop, X + outside click closes

Mobile / responsive

Use Chrome DevTools → Toggle device toolbar

Test widths: iPhone SE, iPhone 14 Pro, Pixel

Check:

Hero section doesn’t look cropped weird

Property grid wraps nicely

Lightbox arrows are clickable and not overlapping the image

Tip: You can test on your phone before going live by running a local server and visiting your computer’s local IP on the same Wi-Fi — but easiest is to push and test the GitHub Pages link.

Common “gotchas”

Forgetting to update images array after adding files

Wrong filename pattern (must be N-900.webp, N-1600.webp, N-2200.webp)

Mismatch between galleryPage path and actual file

Huge images (keep each file under GitHub’s limits; WebP helps a lot)

Future improvements (optional, not required now)

Auto-generate new gallery pages from a single template + query string (one HTML file for all properties)

Add a second icon type per property (Zillow/Redfin)

Add “Next / Previous property” navigation in gallery pages
