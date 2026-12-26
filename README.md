# React Admin Dashboard

An animated admin dashboard in React and GSAP: seven sections, seven themes, and a light and dark switch.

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

The new dashboard opens by default. The white one is still in `src/white-admin-web/`, unchanged. To show it again, use
`<WhiteAdminWeb />` in `src/main.tsx`:

```tsx
import { WhiteAdminWeb } from './white-admin-web'
```

## What is new in version 2

- Three new sections: **Marketing**, **Reports** and **Orders**, next to Home, Users, Finance and Products
- A turning globe, a live shipping map, a revenue forecast, a sales funnel, heatmaps and more charts
- A light and dark switch in the header
- Seven themes: `porcelain`, `midnight`, `sand`, `sage`, `lilac`, `graphite` and `abyss` (dark glass)

## Use it in your own project

Copy `src/admin-dashboard/` (it is self-contained), run `npm install gsap`, then:

```tsx
import { AdminDashboardNeuWeb } from './admin-dashboard'

<AdminDashboardNeuWeb look="porcelain" name="Your name" avatar="/you.jpg" />
```

| Prop | What it does |
| --- | --- |
| `look` | The theme it opens in |
| `name`, `avatar` | Who is signed in |
| `pace` | Speed of the animations: 1 is normal, 2 is twice as slow |
| `onNavigate` | Called with the section's name when one opens |

The numbers are sample data. Put your own in `src/admin-dashboard/data.ts`. The layout is made for desktop screens, 1440 px and wider.

## Credits

- Base of the soft theme: [neu](https://neu.beyondtheinnovation.com) by Beyond The Innovation (MIT)
- Typeface of the Abyss theme: Urbanist (SIL Open Font License)
