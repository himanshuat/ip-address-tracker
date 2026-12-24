<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="images/logo-light.svg">
    <img alt="IP Address Tracker: IPv4 and IPv6 Geolocation on an Interactive Map" src="images/logo-dark.svg" width="100%">
  </picture>
</p>

<p align="center">
  A lightweight, zero-build IPv4 and IPv6 geolocation tracker with an interactive full-viewport map.
</p>

<p align="center">
  <a href="https://himanshuat.github.io/ip-address-tracker/"><strong>Live Site</strong></a>
</p>

## Overview

IP Address Tracker automatically detects your current IP address on load and lets you search any valid IPv4 or IPv6 address to inspect its geographic location, UTC timezone offset, and ISP on an interactive map. Built as a solution to the [Frontend Mentor IP Address Tracker challenge](https://www.frontendmentor.io/challenges/ip-address-tracker-I8-0yYAH0) using vanilla HTML, modern CSS, and ES module JavaScript with no build step.

## Features

- **Automatic initial lookup:** Detects and maps your current IP address as soon as the page loads.
- **IPv4 and IPv6 validation:** Validates IP addresses client-side with instant inline error feedback before making API requests.
- **Interactive full-viewport map:** Renders Mapbox Streets v12 tiles through Leaflet with a custom tip-anchored location pin and native `<button>` zoom controls.
- **Zero-scroll responsive layout:** Adapts from a stacked mobile card to a 2-column tablet grid and a 4-column desktop card inside a single `100dvh` viewport.
- **Accessible by default:** Semantic `<dl>` results with `aria-live` announcements, visually hidden form labels, WCAG AA text contrast, `:focus-visible` outlines, dismissible toast notifications for API errors, and `prefers-reduced-motion` support.
- **Adaptive assets and metadata:** Includes a browser-theme adaptive SVG favicon, Open Graph and Twitter Card preview tags, and dark/light README banners.

## Tech Stack

- **Markup:** Semantic HTML5
- **Styling:** Vanilla CSS3 (custom properties, logical properties, fluid `clamp()` sizing, mobile-first `em` media queries)
- **Scripting:** Vanilla JavaScript (ES Modules, Fetch API)
- **Mapping:** [Leaflet 1.9.4](https://leafletjs.com/) with [Mapbox](https://www.mapbox.com/) Streets v12 tiles
- **Geolocation API:** [ipapi.co](https://ipapi.co/)
- **Typography:** [Rubik](https://fonts.google.com/specimen/Rubik) via Google Fonts

## Credits

- **Challenge Design:** [Frontend Mentor](https://www.frontendmentor.io/challenges/ip-address-tracker-I8-0yYAH0)
- **Map Tiles & Data:** © [Mapbox](https://www.mapbox.com/about/maps/) and © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors
- **IP Geolocation:** [ipapi.co](https://ipapi.co/)