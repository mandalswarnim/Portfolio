# Swarnim Mandal — Portfolio

The code behind **[swarnimmandal.me](https://swarnimmandal.me)**: my projects, products and writing.

Built with Next.js 16, React 19, TypeScript, Tailwind CSS and Framer Motion. Deployed on Vercel.

## Pages

| Route              | What's there                                                              |
| ------------------ | ------------------------------------------------------------------------- |
| `/`                | Introduction, featured projects, expertise and testimonials               |
| `/about`           | Background, education, skills and experience                              |
| `/work`            | All projects                                                              |
| `/services`        | Products: the AI Receptionist and StaffScout                              |
| `/ai-receptionist` | AI Receptionist, with a call simulator you can try                        |
| `/blog`            | Build stories, with an [RSS feed](https://swarnimmandal.me/blog/feed.xml) |
| `/uav`             | UAV predictive-maintenance dashboard with 3D views and model results      |
| `/contact`         | Contact form                                                              |

## Run it locally

You need Node 24.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. The site works without any environment variables; only sending contact emails needs them. See [.env.example](.env.example).

## Check your changes

```bash
npm run check
```

This runs linting, formatting, types, tests and a production build.

## Find your way around

[AGENTS.md](AGENTS.md) maps the codebase, explains common tasks and links to the detailed docs in [docs/](docs). It is written for coding agents and works just as well for people.
