# Portfolio Website Documentation

Chintu Sankhla · Data Analyst Portfolio · Version 1.0

## 1. Overview

This project is a personal portfolio website for a data analyst. It presents skills (Excel, SQL, PowerPoint and AI tools), a featured project, a roadmap, education and a contact section. Visitors can send a message through a contact form, and the message is delivered to the owner's email by a small Node.js backend.

**Main features**

- Dark design with animated background, particles, glowing cursor and scroll animations
- Five color themes (Dark, Ocean, Sunset, Forest, Paper) with a one-click switcher that remembers the visitor's choice
- Responsive layout for phones, tablets and desktops
- Quick contact cards for email (phone and WhatsApp can be added)
- Contact form with validation, spam limit and email delivery
- Accessible: keyboard focus outlines, labelled buttons and reduced-motion support

## 2. Project Structure

```
portfolio-site/
  public/
    index.html      page content and structure
    style.css       all design, themes and animations
    script.js       interactions (themes, menu, typing, form)
  server.js         backend that serves the site and sends emails
  package.json      list of required packages
  .env.example      template for private settings
  .gitignore        keeps private files out of GitHub
  README.md         short setup guide
```

The three files inside `public/` are the website itself. If you only want the website without the contact backend, these three files can be hosted on any static host.

## 3. How Each File Works

### index.html

Contains all text and sections in this order: Navbar, Hero, Stats, Skills marquee, About, Skills, Projects, Roadmap, Education, Contact and Footer. Each section has an id (for example `#skills`) that the navigation links use.

### style.css

- **Theme colors** are stored as variables at the top of the file inside `:root` and the `[data-theme="..."]` blocks.
- **Animations** are defined near the bottom under Keyframes.
- **Scroll reveal** is done in pure CSS, so sections appear even if JavaScript fails.
- **Responsive rules** are in the media queries at the end (breakpoints at 960px and 760px).

### script.js

| Feature | What it does |
| --- | --- |
| Theme switcher | Cycles through the five themes and saves the choice in the browser |
| Mobile menu | Opens and closes the hamburger menu |
| Active link | Highlights the navigation link of the section being viewed |
| Typing effect | Rotates the words in the hero line |
| Counters | Counts the stats up when they scroll into view |
| Particle background | Draws moving dots and lines on the canvas |
| Cursor glow | A soft light follows the mouse on desktop |
| Contact form | Validates input and sends it to the backend |

### server.js

A Node.js (Express) server that does three things: serves the files in `public/`, receives form data at `POST /api/contact`, and emails it to the owner using Gmail. It limits each visitor to 5 messages per 15 minutes and trims long input.

## 4. Editing Your Content

### Change text

Open `public/index.html` and edit the text between the tags. Do not rename the `id` or `class` values, because the design and scripts depend on them.

### Change the typing words

In `script.js`, edit the `ROLES` list near the top:

```
const ROLES = ["Excel Data Analysis", "SQL Queries", "Dashboards & Presentations", "AI-Assisted Analysis"];
```

### Change the stat numbers

In `index.html`, change the `data-n` value, for example `<b data-n="5">0</b>`. Keep the visible `0` inside the tag, because the counter starts from it.

### Add a project

Copy one complete `<article class="proj"> ... </article>` block inside the projects grid, then change the title, description and chips. The grid arranges new cards automatically.

### Change theme colors

In `style.css`, find the theme block (for example `[data-theme="ocean"]`) and change the hex values for `--accent`, `--accent-2` and `--accent-3`. To add a new theme, copy a block, give it a new name, and add the same name to the `THEMES` list in `script.js`.

### Add phone and WhatsApp

In the Contact section of `index.html`, the Phone and WhatsApp cards are wrapped in an HTML comment. Replace the placeholder number with the real one, then remove the `<!--` and `-->` lines around them.

- Phone link format: `tel:+91XXXXXXXXXX`
- WhatsApp link format: `https://wa.me/91XXXXXXXXXX` (country code first, no plus sign or spaces)

## 5. Contact Form Backend Setup

### Step 1: Create a Gmail App Password

1. Open your Google Account and go to Security.
2. Turn on 2-Step Verification.
3. Search for App passwords and create one named portfolio.
4. Copy the 16-character code. This is not your normal Gmail password.

### Step 2: Install and configure

1. Install Node.js version 18 or newer from nodejs.org.
2. Open a terminal inside the `portfolio-site` folder and run `npm install`.
3. Copy `.env.example` to a new file named `.env` and fill it in:

| Setting | Meaning |
| --- | --- |
| PORT | Port number, default 3000 |
| SMTP\_USER | Gmail address that sends the notification |
| SMTP\_PASS | The 16-character App Password |
| MAIL\_TO | Address where you receive messages |

### Step 3: Run locally

Run `npm start`, open `http://localhost:3000`, and send a test message. Check your inbox and the Spam folder. Pressing Reply on the email answers the visitor directly.

## 6. Publishing the Website

The backend needs a host that runs Node.js, such as Render or Railway.

1. Upload the `portfolio-site` folder to a GitHub repository. The `.gitignore` file keeps `.env` out of the upload.
2. Create a new Web Service from that repository.
3. Set the build command to `npm install` and the start command to `npm start`.
4. In the host's Environment settings, add `SMTP_USER`, `SMTP_PASS` and `MAIL_TO`.
5. Open the link the host provides. The form works automatically because it posts to `/api/contact` on the same address.

**Alternative without a server:** host only the `public/` files on GitHub Pages or Netlify and use a form service such as Formspree. Paste its link into `FORM_ENDPOINT` in `script.js`.

Free plans on some hosts sleep after inactivity, so the first message after a long break can take about a minute.

## 7. Troubleshooting

| Problem | Likely cause and fix |
| --- | --- |
| Styles do not load | The stylesheet link must be exactly `style.css`, and the file must be in the same folder as `index.html` |
| Animations or themes do nothing | `script.js` is missing or has a path error; open the browser console to see the message |
| Server stops with a missing settings message | `.env` does not exist or one of the three values is empty |
| Email not arriving | Check Spam, confirm the App Password has no spaces and 2-Step Verification is on |
| Form says it could not send | The server is not running, or Gmail rejected the login; check the server terminal for the error |
| Form shows demo mode message | `FORM_ENDPOINT` in `script.js` is empty; use `/api/contact` with the backend, or a form service link |
| Too many messages error | The visitor hit the limit of 5 per 15 minutes; this is intentional |

## 8. Security and Privacy

- Never upload or share the `.env` file or the App Password. If it leaks, delete it in your Google Account and create a new one.
- Any phone number or email shown on the page is public and can be collected by bots, so expect some spam.
- The server only accepts text, trims long fields and validates the email format.
- Keep Node.js and the packages updated by running `npm update` now and then.

## 9. Maintenance Checklist

- Add each new project as soon as it is finished
- Update the Roadmap and Education sections when something changes
- Send a test message through the form every few months
- Check that links, email and phone still work
- Review the site on a phone before sharing it widely

## 10. Technology Summary

- Frontend: HTML, CSS and JavaScript with no frameworks
- Fonts: Space Grotesk and Inter from Google Fonts
- Backend: Node.js with Express, Nodemailer and express-rate-limit
- Email delivery: Gmail SMTP
- Hosting: any Node.js host for the full version, or any static host with a form service
