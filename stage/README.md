# Boston English Center: Restaurant Complaints

An interactive English lesson built with React and Vite. Learners practice describing restaurant problems, making polite complaints, and responding to apologies.

## Features

- Seven lesson slides with progress navigation, saved light/dark themes, and smooth slide transitions.
- Responsive layouts for desktop, tablet, and mobile.
- Complaint-and-response matching with colored connectors, pair badges, score, and elapsed timer.
- Video dialogue with synchronized transcript audio playback and auto-scrolling.
- Comprehension quiz with Enter-key support, question review stepper, and retake option.
- Vocabulary study (Slide 5) and Apologies & Resolutions (Slide 6) with **listen-only** audio playback (individual terms/phrases, Listen to All, and Listen to Scene — no microphone required).
- Sentence-reordering activities with drag-and-drop, click support, and duplicate-word aware checking.

Audio playback uses the browser's built-in Web Speech API (`speechSynthesis`), so no microphone permissions are needed.

## Requirements

- Node.js supported by Vite 8.
- npm.
- A modern browser with Web Speech synthesis support (Chrome, Edge, Safari, or Firefox).

## Run locally

From the `boston-english-lesson` directory:

```sh
cd boston-english-lesson
npm install
npm run dev
```

Open the local URL printed by Vite in the terminal.

## Available scripts

Run inside `boston-english-lesson/`:

```sh
npm run dev      # Start the development server
npm run build    # Create a production build in dist/
npm run preview  # Preview the production build locally
npm run lint     # Run Oxlint
```
