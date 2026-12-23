# Deven Rajput — Portfolio

Personal portfolio website for **Deven Rajput** (Full Stack App & Web Developer), built with HTML5, Tailwind CSS, GSAP, and vanilla JavaScript.

## Project Structure

```text
portfolio/
├── index.html                  # Main portfolio page
├── README.md
└── assets/
    ├── css/
    │   └── style.css           # Custom styles, theming overrides & splash screen
    ├── js/
    │   └── script.js           # Navigation, scroll-spy, GSAP animations & contact form
    └── images/
        ├── about-me.jpg
        ├── hero-clean.png
        ├── logo.png
        ├── profile.jpg
        └── projects/           # Project preview thumbnails
            ├── chat-webapp.png
            ├── finey-mobile.png
            ├── medlookup.png
            ├── skippr.png
            ├── story-buddy.png
            └── website-builder.png
```

## Features

- **Cinematic Intro Splash**: Progress-animated opening curtain with skip support (`click`, `Enter`, `Space`, `Escape`) and `prefers-reduced-motion` support.
- **GSAP Animations**: Timeline entrance transitions, 3D mouse parallax on the hero section, animated stats counters, and ScrollTrigger section reveals.
- **Theme Switcher**: Dark and light mode toggle persisted in `localStorage`.
- **Responsive Design**: Adaptive layout with mobile drawer navigation and expandable project list.
- **Interactive Contact Form**: FormSubmit integration with `mailto:` fallback and honeypot spam protection.

## Technologies

- HTML5 & CSS3
- Tailwind CSS
- GSAP & ScrollTrigger
- Lucide Icons
