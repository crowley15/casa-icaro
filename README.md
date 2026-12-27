# casa ícaro

**[Try the live demo](https://crowley15.github.io/casa-icaro/)** · [Download the project](https://github.com/crowley15/casa-icaro/archive/refs/heads/main.zip) · [Install in Home Assistant](#install-in-home-assistant) · [Card source](winter-home.js)

An illustrated Home Assistant dashboard for a shared tablet or phone. The ski trail gives way to a warm A-frame at night. Each drawing sits inside its card, leaving the controls easy to read.

![Daytime home dashboard with family calendar, routines, energy, media and cleaning](home-day.jpg)

## Explore the dashboard

Open the demo and tap an event on **Home** or **Calendar** to see the event’s time, location and notes. Choose **Calendar** and tap **Fitness** to show or hide its classes. Try **Night** or switch to **Phone layout**. The demo runs in your browser with fictional data and no connection to a home.

<details>
<summary>Open the screenshot gallery · 16 more views</summary>

<table>
<tr><td width="50%"><strong>Home after dark</strong><br><a href="home-night.jpg"><img src="home-night.jpg" alt="Home after dark"></a></td><td width="50%"><strong>The week across four calendars</strong><br><a href="week.jpg"><img src="week.jpg" alt="The week across four calendars"></a></td></tr>
<tr><td width="50%"><strong>Time, location and notes</strong><br><a href="event.jpg"><img src="event.jpg" alt="Time, location and notes"></a></td><td width="50%"><strong>The week with Fitness hidden</strong><br><a href="filtered.jpg"><img src="filtered.jpg" alt="The week with Fitness hidden"></a></td></tr>
<tr><td width="50%"><strong>Manual brightness by room</strong><br><a href="lights.jpg"><img src="lights.jpg" alt="Manual brightness by room"></a></td><td width="50%"><strong>Lights at night</strong><br><a href="lights-night.jpg"><img src="lights-night.jpg" alt="Lights at night"></a></td></tr>
<tr><td width="50%"><strong>Daily net export</strong><br><a href="energy.jpg"><img src="energy.jpg" alt="Daily net export"></a></td><td width="50%"><strong>Grid totals at night</strong><br><a href="power-night.jpg"><img src="power-night.jpg" alt="Grid totals at night"></a></td></tr>
<tr><td width="50%"><strong>TV and music</strong><br><a href="media.jpg"><img src="media.jpg" alt="TV and music"></a></td><td width="50%"><strong>Two vehicles</strong><br><a href="garage.jpg"><img src="garage.jpg" alt="Two vehicles"></a></td></tr>
<tr><td width="50%"><strong>Upstairs and downstairs</strong><br><a href="cleaning.jpg"><img src="cleaning.jpg" alt="Upstairs and downstairs"></a></td><td width="50%"><strong>Routines, tasks and laundry</strong><br><a href="house.jpg"><img src="house.jpg" alt="Routines, tasks and laundry"></a></td></tr>
<tr><td width="50%"><strong>Phone layout · Home</strong><br><a href="phone.jpg"><img src="phone.jpg" alt="Phone layout · Home"></a></td><td width="50%"><strong>Phone layout · Calendar</strong><br><a href="phone-week.jpg"><img src="phone-week.jpg" alt="Phone layout · Calendar"></a></td></tr>
<tr><td><strong>Music and recent listening</strong><br><a href="music.jpg"><img src="music.jpg" alt="Music and recent listening"></a></td><td><strong>More destinations</strong><br><a href="more.jpg"><img src="more.jpg" alt="More destinations"></a></td></tr>
</table>
</details>

## Run the demo locally

Unzip the project, open a terminal in the folder containing `index.html`, and run the following command.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [the local demo](http://127.0.0.1:8080/). Switch to Night, move a light slider, hide a calendar, and narrow the browser to phone width. Demo values are fictional. No Home Assistant connection or build step is required. Stop the server with Ctrl+C.

## Interactive demo and installable card

The [interactive demo](https://crowley15.github.io/casa-icaro/) follows the tablet and phone layouts of dashboard revision 15. Use **More** for the weekly calendar, energy, music, TV remote and vacuum room picker. Try adjusting the lights, switching on a scene or dismissing a low-range notification. After 30 seconds of inactivity the display returns Home. Reload to reset the simulated state.

The demo uses [casa.js](casa.js) and [casa.css](casa.css). The map, floor plans, camera illustrations and events are fictional. Actions simulate local changes only. No accounts, hardware or API keys are required.

The separate **installable card** below has eight views with configurable Home Assistant entities. Installing the card does not install the entire simulated household.

## Eight installable views

| View | What you can do |
| --- | --- |
| Home | See the next three events, weather, energy, routines, TV and cleaning together. |
| Lights | Drag brightness sliders or tap Off, 10%, 50% or 100%. |
| Garage | Compare two vehicle sensors and open their Home Assistant details. |
| Calendar | Browse seven days starting today. Tap a calendar name to hide or show it. Open any event on Home or Calendar for the full entry. |
| Energy | Compare live production and use with the net grid total since midnight. |
| TV & sound | See the current title and artist, open player controls or launch a script. |
| Cleaning | Check both vacuum states and open their device controls. |
| House | Run routines and check tasks and laundry. |

## Install in Home Assistant

1. Create `/config/www/winter-home/`. Copy **winter-home.js**, **winter-family-pencil.webp** and **winter-almanac.webp** into it. Keep the filenames together. Files in this folder may be publicly accessible.
2. Add `/local/winter-home/winter-home.js?v=1.1.0` as a JavaScript module under dashboard resources. Refresh your browser.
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

Run `npm test` with Node 20 or later for offline checks of navigation, demo isolation, calendar filtering, theme changes, daily energy and light commands. The tests use simulated entities. Verify your own scripts and devices separately.
