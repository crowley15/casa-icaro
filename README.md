# Winter Home

An illustrated Home Assistant dashboard for a kitchen tablet or phone. Follow a family onto the ski trail by day and into a warm A-frame at night. The drawings live inside the cards so the controls keep their contrast.

**[Download the project](https://github.com/crowley15/winter-home-dashboard/archive/refs/heads/main.zip)** · [Dashboard YAML](dashboard.yaml) · [Card source](winter-home.js) · [Customization](#make-it-yours)

<table><tr><td width="65%"><img src="winter-family-pencil.webp" alt="The daytime ski trip and nighttime cabin artwork"></td><td><img src="winter-almanac.webp" alt="The nine illustrations used across the dashboard"></td></tr></table>

## Try it with a sample household

Unzip the project, open a terminal in the folder containing `index.html`, and run the following command.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [the local demo](http://127.0.0.1:8080/). Switch to Night, move a light slider, hide a calendar, and narrow the browser to phone width. Demo values are fictional. No Home Assistant connection or build step is required. Stop the server with Ctrl+C.

## Eight views

| View | What you can do |
| --- | --- |
| Home | See the next three events, weather, energy, routines, TV and cleaning together. |
| Lights | Drag brightness sliders or tap Off, 10%, 50% or 100%. |
| Garage | Compare two vehicle sensors and open their Home Assistant details. |
| Calendar | Browse seven days starting today. Tap a calendar name to hide or show it. |
| Energy | Compare live production and use with the net grid total since midnight. |
| TV & sound | See the current title and artist, open player controls or launch a script. |
| Cleaning | Check both vacuum states and open their device controls. |
| House | Run routines and check tasks and laundry. |

## Install in Home Assistant

1. Create `/config/www/winter-home/`. Copy **winter-home.js**, **winter-family-pencil.webp** and **winter-almanac.webp** into it. Keep the filenames together. Files in this folder may be publicly accessible.
2. Add `/local/winter-home/winter-home.js?v=1` as a JavaScript module under dashboard resources. Refresh your browser.
3. Create an empty dashboard. In its raw configuration editor, paste [dashboard.yaml](dashboard.yaml) and save. Use a new dashboard to keep your existing one intact.
4. Check the sample screens with `demo: true`. Replace the example IDs with entities from your own installation. Set `demo: false` when ready. Light, routine and app buttons issue commands immediately in live mode.

For an existing view, add a manual card with the following minimal configuration.

```yaml
type: custom:winter-home
demo: true
```

## Make it yours

- **Artwork.** The family sheet has two equal rows, with day above night. The illustration sheet is a 3 × 3 grid. Replace either with your own WebP using the same proportions.
- **Theme.** The card follows `sun.sun` when available. Set `theme: day` or `theme: night` for a fixed starting appearance. The theme button overrides it until the card reloads.
- **Navigation.** Set `return_seconds: 30` for a shared tablet or `0` to stay on the selected page. The layout uses three, two or one column according to available card width.
- **Calendars.** Configure calendar entities inside Home Assistant. Use `hidden: true` for busy feeds. Filter choices last until the card reloads. The card requests calendar events every three minutes and removes duplicate titles at the same time after filtering.
- **Energy.** Connect two daily energy counters that reset at local midnight. Import minus export gives the day's net balance. Wh, kWh and MWh are supported. Lifetime totals and instantaneous power are unsuitable. Missing readings display as unavailable.
- **Scripts.** Each app and routine points to a script you supply. Try a harmless lighting scene first. Keep account selection, PINs and device-specific setup in your own private installation.

This is a portable edition. It leaves out the original home's tracking map, floor plans, security configuration, private calendar feeds and vendor-specific automations. The card uses the standard Home Assistant more-info dialog for device details. Available controls depend on the entity.

## Troubleshooting and tests

If Home Assistant says the custom element is missing, verify the module URL, confirm all three files are in the same directory, then reload the browser. When upgrading, change the version query in the resource URL. For empty cards, verify the mapped entity ID, units and dashboard user's access.

Run `node test.mjs` with Node 20 or later for offline checks of navigation, demo isolation, calendar filtering, theme changes, daily energy and light commands. The tests use simulated entities. Verify your own scripts and devices separately.
