# Kids Kards 🏆

> Turn every kid into a legend with a custom sports trading card.

Upload a photo, pick a sport, personalize with stats and team name — get a professional sports card in seconds. Download it free or (coming soon) order a printed card shipped to your door.

---

## Live Demo

🔗 [kidskards.vercel.app](https://kidskards.vercel.app)

---

## Features

- 📸 **Photo upload** — drag & drop or click to browse
- ⚽ **9 sports** — Soccer, Baseball, Basketball, Football, Swimming, Gymnastics, Tennis, Hockey, Volleyball
- ✏️ **Full personalization** — name, team, jersey number, season, custom stats
- ⬇️ **Free download** — high-res PNG card generated in the browser
- 📦 **Print orders** — waitlist capture for physical card printing (coming soon)
- 📱 **Mobile friendly** — works on any device

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | Vanilla HTML/CSS/JS — no framework needed |
| Card rendering | HTML Canvas API |
| Backend | Node.js + Express |
| Hosting | Vercel (serverless) |
| Fonts | Google Fonts (Bebas Neue, Inter, Permanent Marker) |

---

## Local Development

```bash
# Install
npm install

# Run locally
npm dev
# → http://localhost:3000
```

---

## Roadmap

- [x] Photo upload + card generator
- [x] 9 sports with custom themes
- [x] Canvas-based card download
- [x] Waitlist / order capture API
- [ ] Physical card printing integration (Printful / Gelato)
- [ ] Payment processing (Stripe)
- [ ] Card sharing (social media)
- [ ] Team bulk ordering for coaches
- [ ] Custom card templates per sport
- [ ] AI background removal for cleaner cards

---

## Project Structure

```
kidskards/
├── public/
│   └── index.html        # Full frontend (HTML + CSS + JS)
├── api/
│   └── index.js          # Express API + Vercel entry point
├── vercel.json           # Vercel routing config
├── package.json
└── README.md
```

---

## Business Model (Planned)

- **Free tier** — digital card download (always free, drives growth)
- **Printed cards** — $9.99 per card, shipped in 3-5 days
- **Team packages** — bulk orders for coaches ($49 for 10 cards)
- **Partner program** — youth sports leagues white-label the platform
