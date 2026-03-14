@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --font-syne: 'Syne', sans-serif;
  --font-plus-jakarta: 'Plus Jakarta Sans', sans-serif;
  --font-jetbrains: 'JetBrains Mono', monospace;
}

* {
  box-sizing: border-box;
  padding: 0;
  margin: 0;
}

html,
body {
  max-width: 100vw;
  overflow-x: hidden;
  background-color: #0A0B09;
  color: #D4D9CC;
  font-family: var(--font-plus-jakarta);
  -webkit-font-smoothing: antialiased;
}

/* ── Scrollbar ────────────────────────────────── */
::-webkit-scrollbar { width: 4px; height: 4px; }
::-webkit-scrollbar-track { background: #111310; }
::-webkit-scrollbar-thumb { background: #2A2D26; border-radius: 2px; }
::-webkit-scrollbar-thumb:hover { background: #3D4238; }

/* ── Selection ────────────────────────────────── */
::selection {
  background: rgba(184, 255, 71, 0.2);
  color: #B8FF47;
}

/* ── Status Badge Utilities ───────────────────── */
@layer components {
  .badge-processing    { @apply bg-amber/10 text-amber border border-amber/20; }
  .badge-pending       { @apply bg-sky/10 text-sky border border-sky/20; }
  .badge-approved      { @apply bg-acid/10 text-acid border border-acid/20; }
  .badge-posted        { @apply bg-xero/10 text-xero border border-xero/20; }
  .badge-error         { @apply bg-coral/10 text-coral border border-coral/20; }

  .card {
    @apply bg-surface border border-border rounded-2xl;
  }

  .btn-primary {
    @apply bg-acid text-void font-display font-700 text-sm px-5 py-2.5 rounded-xl
           hover:bg-acid-dim transition-colors duration-150 cursor-pointer;
  }

  .btn-ghost {
    @apply bg-transparent text-mid border border-border text-sm px-5 py-2.5 rounded-xl
           hover:border-muted hover:text-bright transition-colors duration-150 cursor-pointer;
  }

  .input-field {
    @apply bg-carbon border border-border rounded-xl px-4 py-2.5 text-sm text-bright
           placeholder:text-dim focus:outline-none focus:border-acid/50 transition-colors;
  }
}

/* ── Scan Animation ───────────────────────────── */
.scan-overlay {
  position: absolute;
  left: 0; right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, #B8FF47, transparent);
  animation: scanLine 2s linear infinite;
  opacity: 0.7;
  pointer-events: none;
}

/* ── Shimmer Skeleton ─────────────────────────── */
.shimmer {
  background: linear-gradient(
    90deg,
    #1E2019 25%,
    #2A2D26 50%,
    #1E2019 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.8s linear infinite;
}

/* ── Source Icon Dots ─────────────────────────── */
.source-upload { @apply text-mid; }
.source-scan   { @apply text-amber; }
.source-gmail  { @apply text-sky; }

/* ── Confidence Bar ───────────────────────────── */
.confidence-bar {
  height: 3px;
  border-radius: 2px;
  background: #1E2019;
  overflow: hidden;
}
.confidence-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 1s ease;
}
