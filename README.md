# Award style game website 🎮

The landing page of a game, in React: full screen videos, titles that fold in word by word, and cards that tilt under the mouse. Practice work, made along a JavaScript Mastery course. It wears the name and the art of Zentry and has nothing else to do with them.

**Made with** React 18, Vite, GSAP (ScrollTrigger) and Tailwind CSS 3

![The first screen of the page: the words REDEFINE and GAMING in huge letters over a dark game scene with a character in a yellow jacket](docs/screenshot.webp)

## Run it

```bash
git clone https://github.com/RolandMarton/react-awards-winning-website.git
cd react-awards-winning-website
npm ci
npm run dev
```

Then open the address Vite prints, normally http://localhost:5173. Move the mouse to the middle of the first screen: there is a second video hiding there, and a click lets it out.

## See it move

https://github.com/user-attachments/assets/fb90d5f9-4742-4b7d-bc6f-82683f2d6a64

## What is inside

- `src/components/`: one file for each part of the page, from the hero to the footer
- `AnimatedTitle.jsx`: the folding titles, used again and again
- `public/`: the videos, pictures, fonts and one music loop, behind the small button in the menu
