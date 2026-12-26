# React Admin Dashboard

An animated admin dashboard in React and GSAP: seven sections and one switch between a light and a dark theme.

![Marketing section, light theme](docs/light.png)
![Orders section, dark theme](docs/dark.png)

> Made by **Starloom**. More animated components: [@starloom.in](https://instagram.com/starloom.in)

## Run it

```bash
npm install
npm run dev
```

## Already have version 1?

```bash
git pull
npm install
```

Version 2 replaces the white dashboard. Version 1 is still in the history:

```bash
git checkout 3afc28b
```

## What is new in version 2

- Three new sections: **Marketing**, **Reports** and **Orders**, next to Home, Users, Finance and Products
- A turning globe, a live shipping map, a revenue forecast, a sales funnel, heatmaps and more charts
- A light and a dark theme, with a switch in the header

## Use it in your own project

Copy `src/admin-dashboard/` (it is self-contained), run `npm install gsap`, then:

```tsx
import { AdminDashboardNeuWeb } from './admin-dashboard'

<AdminDashboardNeuWeb theme="light" name="Your name" avatar="/you.jpg" />
```

| Prop | What it does |
| --- | --- |
| `theme` | The theme it opens in: `light` or `dark` |
| `name`, `avatar` | Who is signed in |
| `pace` | Speed of the animations: 1 is normal, 2 is twice as slow |
| `onNavigate` | Called with the section's name when one opens |

The numbers are sample data. Put your own in `src/admin-dashboard/data.ts`. The layout is made for desktop screens, 1440 px and wider.

## Credits

- Base of the design: [neu](https://neu.beyondtheinnovation.com) by Beyond The Innovation (MIT)
