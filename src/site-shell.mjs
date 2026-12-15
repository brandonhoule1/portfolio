function renderHomeHeader(active = 'home') {
  const links = [
    ['/', 'Home', 'home'],
    ['/how-i-work/', 'How I Work', 'work'],
   ['/case-studies.html', 'Case Studies', 'case-studies'],
    ['/leadership.html', 'How I Lead', 'leadership'],
    ['/how-i-think-about-ai.html', 'Insights', 'insights'],
    ['/resume.html', 'Résumé', 'resume'],
    ['/contact/', 'Contact', 'contact']
  ];
  const nav = links.map(([href, label, id]) => '<a href="' + href + '"' + (id === active ? ' aria-current="page"' : '') + (id === 'contact' ? ' class="home-nav-contact"' : '') + '>' + label + '</a>').join('');
  return '<header class="home-header"><a class="brand home-brand" href="/" aria-label="Brandon Houle, AI Enablement Leader"><span class="brand-name">Brandon Houle</span><span class="brand-divider" aria-hidden="true"></span><span class="brand-role">AI Enablement Leader</span></a><nav class="home-nav" aria-label="Main navigation">' + nav + '</nav></header>';
}

export function renderSiteHeader(active = '') {
  return renderHomeHeader(active);
}

export function renderSiteFooter() {
  return '<footer class="site-footer"><div class="footer-intro"><a class="brand" href="/"><span class="brand-name">Brandon Houle</span><span class="brand-role">Technology Leader / Innovator</span></a><p>AI for routine work. People bring judgment, feeling, thinking, creativity, and decisions.</p></div><div class="footer-links"><span class="footer-label">HIRING</span><a href="/recruiter/" aria-label="Recruiter guide for hiring teams">Recruiter guide</a><a href="/ai-enablement-perspectives.html" aria-label="Hiring manager guide">Hiring manager guide</a><a href="/resources/ledger/">Hiring brief</a></div><div class="footer-links"><span class="footer-label">PROFILE</span><a href="/resume.html">Online resume</a><a href="/downloads/Brandon-Houle-Resume.pdf">Download resume</a><a href="https://www.linkedin.com/in/brandon-houle">LinkedIn</a></div><div class="footer-links"><span class="footer-label">WORK & WRITING</span><a href="/how-i-work/">How I Work</a><a href="/leadership.html">Leadership</a><a href="/ai-enablement.html">AI Enablement</a><a href="/how-i-think-about-ai.html">How I think about AI</a><a href="/first-90-days.html">First 90 days</a><a href="/case-studies.html">Case studies</a><a href="/blog/">Blog</a></div><div class="footer-links"><span class="footer-label">INDEPENDENT STUDIES</span><a href="/independent/">Independent studies</a></div><div class="footer-links"><span class="footer-label">CONTACT</span><a href="/contact/">Contact form</a><a href="https://brandonhoule.com">brandonhoule.com</a></div><div class="footer-base"><span>Brandon Houle · Technology Leader / Innovator</span><span>AI Enablement · Engineering · Quality</span></div></footer>';
}

export function applySiteShell(html, active = '') {
  const withHeader = replaceShellMarker(html, '<!--SITE_HEADER-->', renderSiteHeader(active));
  const withFooter = replaceShellMarker(withHeader, '<!--SITE_FOOTER-->', renderSiteFooter());
  return withFooter.replace('</head>', '<link rel="stylesheet" href="/folio.css"></head>').replace('</body>', '<script src="/scripts/chatbase.js" defer></script></body>');
}

function replaceShellMarker(html, marker, content) {
  const first = html.indexOf(marker);
  if (first < 0 || html.indexOf(marker, first + marker.length) >= 0) {
    throw new Error(`Expected exactly one ${marker} marker in page template.`);
  }
  return html.slice(0, first) + content + html.slice(first + marker.length);
}
