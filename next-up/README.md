# NEXT Up

**Say it once. Tap it done.**

NEXT Up is a free to-do app that runs inside your own Claude, for people who work in Outlook and Teams. You add a task. Claude reads your mail, calendar and chats and prepares the next step, for example the reply with a Send button. You take it with one tap.

You need a paid Claude plan and Microsoft 365. It does not work with Gmail.

**The site, the film and a demo you can press: https://pierreobv.github.io/next-up/**

## Get it

1. Download [NEXT-Up.zip](https://pierreobv.github.io/next-up/download/NEXT-Up.zip).
2. Give the zip to Claude, on the web or in the desktop app, and say: *Read SETUP FOR CLAUDE.md in this zip and install NEXT Up for me.*
3. Open your NEXT Up and press **Switch on**. Then put it [on your phone](https://pierreobv.github.io/next-up/guide/).

With a work account, a Microsoft administrator has to approve Claude's Microsoft 365 connector once. [How to connect Claude to Outlook](https://pierreobv.github.io/next-up/connect-claude-to-outlook/) has the steps and a note for IT. monday.com is only needed for the button on the phone. HubSpot and Fathom are optional.

## What is in here

| Folder | What it is |
|---|---|
| `app/` | The app itself. Plain JavaScript, no build step. The same files are in the zip. |
| `download/` | The package to install, with the instructions for Claude. |
| `demo/` | The stage for the live demo: invented people, a made-up office and a Claude with a script. |
| `guide/` | The phone guide. |
| `connect-claude-to-outlook/`, `microsoft-to-do-alternative/` | Two pages for people who search for this. |
| `index.html`, `assets/` | The site. `assets/ink.js` draws the engravings live. |

## Where your data goes

Your copy is a private page in your own Claude account, with its own database there. Claude reads through the connectors you have allowed. There is no server of ours, and nobody at NEXT.io can see your list. A message goes out when you press Send.

The site itself sets no cookies. It counts visits and downloads with Ahrefs Analytics.

---

NEXT Up is made at [NEXT.io](https://next.io). It is not made or endorsed by Anthropic, Microsoft, monday.com, HubSpot or Fathom. Licences of the work by others inside it are in [NOTICES.txt](NOTICES.txt).
