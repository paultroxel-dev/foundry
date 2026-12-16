// Where the field actually happens: feeds worth reading, meetups worth
// attending, maker spaces worth joining, and the conferences where the work is
// presented first.
export const COMMUNITY_SOURCES = [
  "defcon-media",
  "ccc-media",
  "first-org",
  "hackerspaces",
  "owasp-chapters",
  "oshw-def",
  "chipwhisperer-docs",
  "cisa-kbas",
];

export const FEEDS = [
  {
    name: "Hackaday",
    url: "https://hackaday.com/",
    kind: "blog",
    cadence: "daily",
    what: "Teardowns, reverse engineering and bench work, written by people who did it. The comments are often better than the article.",
  },
  {
    name: "Schneier on Security",
    url: "https://www.schneier.com/",
    kind: "blog",
    cadence: "several a week",
    what: "Policy and cryptography commentary with links to primary sources. The weekly crypto-gram digest is the efficient version.",
  },
  {
    name: "Google Project Zero",
    url: "https://googleprojectzero.blogspot.com/",
    kind: "research",
    cadence: "monthly",
    what: "The gold standard for vulnerability write-ups. Read them for the method: how a bug was found, not just what it was.",
  },
  {
    name: "Trail of Bits blog",
    url: "https://blog.trailofbits.com/",
    kind: "research",
    cadence: "weekly",
    what: "Firmware, cryptography and tooling, with released code. Their posts on fuzzing embedded parsers are directly reusable.",
  },
  {
    name: "NCC Group Research",
    url: "https://research.nccgroup.com/",
    kind: "research",
    cadence: "weekly",
    what: "Hardware and embedded write-ups from a consultancy, including glitching and side-channel case studies.",
  },
  {
    name: "NewAE / ChipWhisperer",
    url: "https://www.newae.com/blog",
    kind: "vendor",
    cadence: "monthly",
    what: "The people who made the capture hardware publish their methodology. Start here before buying anything for side-channel work.",
  },
  {
    name: "CISA Known Exploited Vulnerabilities",
    url: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
    kind: "feed",
    cadence: "continuous",
    what: "The list of bugs that are being exploited right now. Machine-readable, and the honest input to any patch-priority argument.",
  },
  {
    name: "media.ccc.de",
    url: "https://media.ccc.de/",
    kind: "video",
    cadence: "continuous",
    what: "Every Chaos Communication Congress and Camp talk, free and indexed. The hardware tracks are consistently the deepest anywhere.",
  },
  {
    name: "DEF CON media archive",
    url: "https://media.defcon.org/",
    kind: "video",
    cadence: "annual",
    what: "Talk recordings and slide decks going back decades. The Hardware Hacking village material is the practical half.",
  },
];

export const MEETUPS = [
  {
    name: "DEF CON groups (DCG)",
    url: "https://forum.defcon.org/",
    what: "Local monthly meetups under the DEF CON banner, in most large cities. Usually free, usually a talk plus a bench session.",
    cost: "free",
  },
  {
    name: "OWASP chapters",
    url: "https://owasp.org/chapters/",
    what: "Application and product security, with strong local chapters. Useful for the software half of embedded work.",
    cost: "free",
  },
  {
    name: "BSides",
    url: "https://bsides.org/",
    what: "Community conferences in dozens of cities. The best first-talk venue in the field, and cheap or free to attend.",
    cost: "free to low",
  },
  {
    name: "2600 meetings",
    url: "https://www.2600.com/meetings/",
    what: "Long-running monthly meetups, informal and open. Good for finding the local hardware people who do not post online.",
    cost: "free",
  },
  {
    name: "Local university security labs",
    url: "https://www.first.org/",
    what: "Most research groups run open reading groups or seminars. Email the group's contact address and ask to attend one.",
    cost: "free",
  },
  {
    name: "ChipWhisperer / NewAE community",
    url: "https://forum.newae.com/",
    what: "Where the practical side-channel questions get answered by the people who wrote the tooling.",
    cost: "free",
  },
];

export const MAKER_HUBS = [
  {
    name: "Hackerspaces.org directory",
    url: "https://wiki.hackerspaces.org/List_of_Hacker_Spaces",
    what: "The global list of member-run workshops. Look for one with a rework station, a scope and an electronics night.",
    cost: "usually monthly dues",
  },
  {
    name: "Fab Labs",
    url: "https://fablabs.io/",
    what: "Digital fabrication: PCB milling, laser cutting, 3D printing. Useful when you need an enclosure or a jig, not a soldering iron.",
    cost: "per hour or membership",
  },
  {
    name: "University maker spaces",
    url: "https://makerspace.com/",
    what: "Many universities open their shops to the public for a fee. The equipment is usually better than a commercial shop's.",
    cost: "varies",
  },
  {
    name: "Public library maker labs",
    url: "https://www.oshwa.org/definition/",
    what: "Increasingly common, often free, and usually have a 3D printer and a small electronics bench. Worth checking before you buy anything.",
    cost: "free",
  },
  {
    name: "Tool libraries",
    url: "https://localtools.org/",
    what: "Borrow a scope or a hot-air station for a weekend instead of buying one. The cheapest way to find out whether you need it.",
    cost: "free to low",
  },
];

export const EVENTS = [
  {
    name: "Chaos Communication Congress",
    url: "https://events.ccc.de/",
    when: "late December",
    where: "Germany",
    what: "The deepest hardware-security track in the world, and every talk is published free within weeks.",
  },
  {
    name: "DEF CON",
    url: "https://defcon.org/",
    when: "August",
    where: "Las Vegas",
    what: "Villages are the point: Hardware Hacking, Car Hacking, ICS. Bring a badge and a soldering iron.",
  },
  {
    name: "Hexacon",
    url: "https://www.hexacon.fr/",
    when: "October",
    where: "Paris",
    what: "Offensive hardware and embedded research, single track, high signal.",
  },
  {
    name: "hardwear.io",
    url: "https://hardwear.io/",
    when: "spring and autumn",
    where: "Netherlands and USA",
    what: "Training plus a conference dedicated to hardware security. The trainings are where practitioners actually learn glitching.",
  },
  {
    name: "REcon",
    url: "https://recon.cx/",
    when: "June",
    where: "Montreal",
    what: "Reverse engineering across hardware and software, with a strong firmware and radio presence.",
  },
  {
    name: "FIRST Conference",
    url: "https://www.first.org/events/",
    when: "June",
    where: "rotates",
    what: "Incident response at national scale. Where the people who handle real compromises compare notes.",
  },
];

export const COMMUNITY_HABITS = [
  {
    title: "Read one primary source a week",
    body: "A CVE write-up, a vendor advisory, a paper. One, read properly, beats a feed of headlines. Keep the link and one sentence about why it mattered.",
  },
  {
    title: "Attend the same room three times",
    body: "The first visit is noise. The third is where the conversations happen. Pick one local room and keep the date.",
  },
  {
    title: "Bring the thing you built",
    body: "A board, a dump, a script. Physical artefacts start conversations that a business card never will.",
  },
  {
    title: "Publish one write-up per quarter",
    body: "A lab worksheet cleaned up is a write-up. It does not need to be novel; it needs to be reproducible and dated.",
  },
];