# Navigation flow

## Route map and entry points

<!-- For each route, record screen, layout, access conditions, and entry points. -->

## User journeys

<!-- Describe transitions, triggers, redirects, back behavior, and exits. -->

## Alternate flows

<!-- Record failures, unknown routes, direct links, refresh behavior, and open decisions. -->

## Bundled demo flow

`/` redirects to `/login`. A successful sign-in opens `/dashboard`. Visiting `/dashboard` without a session or signing out returns to `/login`. An established tab session survives reload. Unknown routes offer a link back to the start.

The private navigation links Painel (`/dashboard`) and Usuários (`/users`). Both routes require the demo tab session. The header shows the current location. Below `lg`, navigation opens in a drawer; choosing either entry closes it, and dismissing it with Escape returns focus to the menu button. The users page keeps the current route while its create, edit, and delete dialogs are open.

On `/dashboard`, changing the report period or downloading a CSV keeps the current route. Opening the dashboard starts a new view on the 7-day period.
