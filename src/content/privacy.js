// Digital privacy: threat modelling, operating systems, brands worth your money,
// hygiene habits, buildable setups and the tactics that actually change outcomes.
// Every recommendation names its cost and its limit — a tool that hides your IP
// does not hide your fingerprints, and the page never pretends otherwise.

import { AI_GROUPS } from "./privacy-ai";

export const PRIVACY_SECTIONS = [
  { id: "threat-model", label: "Threat model" },
  { id: "levels", label: "Threat levels" },
  { id: "operating-systems", label: "Operating systems" },
  { id: "tools", label: "Tools & brands" },
  { id: "ai", label: "Private AI" },
  { id: "hygiene", label: "Hygiene" },
  { id: "setups", label: "Setups" },
  { id: "tactics", label: "Tactics" },
  { id: "myths", label: "Myths" },
  { id: "security", label: "Security hygiene" },
  { id: "brands-table", label: "Privacy or security?" },
  { id: "reading", label: "Reading" },
];

export const THREAT_MODEL = {
  title: "Privacy is a threat model, not a shopping list.",
  body: "A VPN does nothing about the photos in your camera roll. A de-Googled phone does nothing about the name on your bank account. Before you buy anything, write down what you are protecting, who you are protecting it from, and what breaks if you fail. Everything below is ordered by that answer, not by how clever the tool is.",
  questions: [
    {
      q: "What do you actually hold?",
      detail:
        "Messages, location history, medical records, source material, a business, a family, a public argument. Name the files and the relationships, not the vibe.",
    },
    {
      q: "Who is the adversary?",
      detail:
        "An ad network, a data broker, a stalker, an employer, a platform's trust-and-safety team, a national agency. Each one has a different reach and a different budget.",
    },
    {
      q: "How much effort will they spend on you?",
      detail:
        "Targeted or dragnet? Dragnet is cheap and defeated by ordinary hygiene. Targeted is expensive and defeated by compartmentalisation, not by a VPN subscription.",
    },
    {
      q: "What happens if it fails?",
      detail:
        "An awkward ad, a doxxing attempt, a lost job, a legal case, physical danger. The consequence sets how much friction is worth accepting.",
    },
    {
      q: "What friction will you actually tolerate?",
      detail:
        "A setup you abandon in a week protects nothing. Pick the tier you will keep using on a bad Tuesday.",
    },
  ],
  tiers: [
    {
      name: "Baseline",
      who: "Everyone, including people who think they have nothing to hide.",
      what: "Password manager, hardware-key or app 2FA, updates, encrypted devices, tracker blocking, aliased email, data-broker opt-outs.",
      tone: "mint",
    },
    {
      name: "Compartmented",
      who: "Writers, researchers, organisers, people with one sensitive role in an otherwise ordinary life.",
      what: "Separate identities and browser profiles, separate phone number and email, E2EE messaging, a second OS or VM, metadata scrubbing.",
      tone: "azure",
    },
    {
      name: "Hostile",
      who: "People facing a targeted, funded adversary.",
      what: "Qubes or Tails, Tor, pseudonymous payment, dedicated hardware, physical security, an operational routine reviewed with someone who does this for a living.",
      tone: "ember",
    },
  ],
};

const card = (name, url, tag, price, bestFor, note, caveat) => ({
  name,
  url,
  tag,
  price,
  bestFor,
  note,
  caveat,
});

export const OS_GROUPS = [
  {
    id: "mobile-os",
    label: "Phones",
    blurb:
      "A phone is the most identifying object you own: it knows where you sleep, who you call and what you searched at 2am. Choose the OS for its update policy and its attack surface, not its wallpaper.",
    tools: [
      card(
        "GrapheneOS",
        "https://grapheneos.org",
        "open source",
        "free (Pixel hardware required)",
        "The strongest practical mobile privacy and security available today.",
        "Hardened Android with sandboxed Google Play (optional), per-app network and sensor permissions, verified boot, fast security patches, and no vendor telemetry. This is the recommendation for anyone whose adversary is more than an ad network.",
        "Pixel only, and recent Pixels at that. Banking apps that demand SafetyNet/Play Integrity may refuse to run; check yours before you commit."
      ),
      card(
        "iOS",
        "https://www.apple.com/ios/",
        "commercial",
        "included with the device",
        "The best privacy you can get without leaving a mainstream ecosystem.",
        "Strong default encryption, App Tracking Transparency, per-app location and photo scoping, Lockdown Mode for targeted threats, and Advanced Data Protection for iCloud if your region allows it. Turn on ADP, turn off analytics sharing, and audit Location Services once a quarter.",
        "Apple still controls the platform and the app store, and iCloud backups are only end-to-end encrypted with ADP on. You are trusting a company, not holding the keys."
      ),
      card(
        "CalyxOS",
        "https://calyxos.org",
        "open source",
        "free (Pixel and Fairphone)",
        "De-Googled Android with an easier learning curve than GrapheneOS.",
        "Android without Google services, with microG optional for the apps that need it, a built-in firewall and a sensible default app set. Good for people who want ordinary phone behaviour without the data flow.",
        "Security hardening trails GrapheneOS and update speed depends on the device. Fairphone support buys repairability at the cost of a slower chip."
      ),
      card(
        "/e/OS",
        "https://e.foundation",
        "open source",
        "free (device support varies)",
        "Older or unsupported hardware that would otherwise be e-waste.",
        "A de-Googled Android fork with the widest device list, plus an optional paid device and cloud from Murena. Useful when the alternative is an unpatched stock ROM.",
        "Wide support means uneven quality: check the specific device's patch level before trusting it with anything sensitive."
      ),
      card(
        "Stock Android (Pixel, Samsung)",
        "https://www.android.com",
        "commercial",
        "included with the device",
        "People who will not flash a ROM but will change settings.",
        "If you stay: remove the Google account you do not need, turn off ad ID and location history, restrict background location, use a private DNS profile and review permissions app by app. It is better than nothing and worse than GrapheneOS.",
        "The OS is built to profile you. Settings reduce the flow; they do not stop it, and vendor analytics survive most of them."
      ),
    ],
  },
  {
    id: "desktop-os",
    label: "Computers",
    blurb:
      "Pick an OS whose defaults are on your side, then add compartmentalisation. The biggest privacy win on a laptop is not a distro — it is separate user accounts or VMs so one compromise does not read everything.",
    tools: [
      card(
        "Fedora Silverblue",
        "https://fedoraproject.org/atomic-desktops/silverblue/",
        "open source",
        "free",
        "A daily-driver Linux that resists breakage and tampering.",
        "Atomic, image-based Fedora: the base system is read-only, apps are Flatpaks, and a bad update is one reboot away from being rolled back. Full-disk encryption, SELinux enforcing, and no telemetry by default.",
        "Flatpak sandboxing is good but not uniform; check permissions with Flatseal. Some vendor tools assume a mutable root filesystem."
      ),
      card(
        "Debian",
        "https://www.debian.org",
        "open source",
        "free",
        "Boring, auditable, long-lived machines.",
        "The least surprising Linux there is: no telemetry, enormous package archive, security support measured in years. Stable is ideal for a machine you set up once and forget.",
        "Older packages, and firmware for very new hardware can lag. Non-free firmware is now included by default, which is the right call and still worth knowing."
      ),
      card(
        "Pop!_OS",
        "https://pop.system76.com",
        "open source",
        "free",
        "Yes: a privacy-friendly desktop that is also a sensible security default.",
        "System76's Ubuntu-based distribution ships full-disk encryption at install, no vendor telemetry, no account requirement, and a curated store instead of a pile of PPAs. It patches on a normal Ubuntu cadence, which is the part that actually keeps a machine secure. Auto-tiling and the recovery partition make it pleasant to live in and easy to fix.",
        "It is not an anonymity system and not a hardened one: no Tor routing, no compartmentalisation, and the Ubuntu base means Snap and the usual Canonical defaults. Treat it as a good daily driver, not a threat-model answer for a targeted adversary."
      ),
      card(
        "Qubes OS",
        "https://www.qubes-os.org",
        "open source",
        "free",
        "Compartmentalisation for people with a real adversary.",
        "Every task runs in its own VM: work, personal, banking, Tor, a disposable browser. A compromise in one qube cannot read the others, and the UI makes the separation visible. The strongest desktop privacy architecture available.",
        "Needs RAM (16 GB minimum, 32 comfortable), a CPU with VT-x/VT-d and IOMMU, and patience. It is a workflow change, not an install."
      ),
      card(
        "Tails",
        "https://tails.net",
        "open source",
        "free (USB stick)",
        "Leaving no trace on a machine you do not own.",
        "Amnesic live OS that forces all traffic through Tor, wipes RAM on shutdown, and ships with the tools a journalist or source needs. Boot from USB, do the sensitive work, pull the stick.",
        "Everything is slower, persistent storage is opt-in and fragile, and Tor exit nodes are blocked by many services. Not a daily driver."
      ),
      card(
        "Whonix",
        "https://www.whonix.org",
        "open source",
        "free",
        "Tor isolation that survives application leaks.",
        "Two VMs: a workstation with no direct network, and a gateway that forces everything through Tor. Applications cannot learn your real IP even if they try.",
        "Runs on top of another OS (VirtualBox, KVM, Qubes). The workstation is still your weakest link — it protects the network path, not your typing."
      ),
      card(
        "macOS",
        "https://www.apple.com/macos/",
        "commercial",
        "included with the hardware",
        "People already in the Apple ecosystem who want sane defaults.",
        "FileVault on by default, Gatekeeper, per-app permissions, SIP, and a strong sandbox. Turn off analytics and Siri uploads, keep ADP on for iCloud, and use a standard (non-admin) account for daily work.",
        "Closed source, vendor-controlled updates, and iCloud is the default destination for almost everything. Local-only accounts take deliberate setup."
      ),
      card(
        "Windows 11 (hardened)",
        "https://www.microsoft.com/windows",
        "commercial",
        "included / OEM licence",
        "People who need Windows for work or games and cannot leave.",
        "Use a local account, disable the advertising ID, diagnostic data and tailored experiences, turn on BitLocker, uninstall the preloaded junk, and keep Defender current. Run sensitive work in a VM or under WSL with its own network rules.",
        "The most telemetry-heavy mainstream OS, and many settings regress with feature updates. Assume Microsoft sees your usage; plan around it rather than fighting it."
      ),
    ],
  },
];

export const TOOL_GROUPS = [
  {
    id: "vpn",
    label: "VPNs",
    blurb:
      "A VPN moves your trust from every network you join to one company. It hides your traffic from the café, the ISP and the hotel, and it hides your IP from the sites you visit. It does not make you anonymous, it does not stop cookies or fingerprints, and it cannot protect you from a login you made without it.",
    note: "Pay with cash or crypto where offered, prefer providers that publish audits and do not require an email address, and avoid any VPN whose marketing promises anonymity.",
    tools: [
      card(
        "Mullvad",
        "https://mullvad.net",
        "paid",
        "€5/month flat",
        "The default recommendation: audited, account-number based, no email required.",
        "No accounts tied to identity, cash and crypto accepted, independently audited no-logs, WireGuard and multihop, plus a browser built with Tor Project and its own encrypted DNS. One price, five devices, no upsell.",
        "Five devices only unless you buy more, and no streaming-unblock marketing. That is the point."
      ),
      card(
        "IVPN",
        "https://www.ivpn.net",
        "paid",
        "from $6/month",
        "People who want an audited provider with strong account hygiene.",
        "Audited no-logs, anonymous account IDs, cash and Monero accepted, port forwarding, multihop, and a public transparency record about requests it receives.",
        "Smaller server fleet than the giants, and the cheapest tier is annual-only."
      ),
      card(
        "Proton VPN",
        "https://protonvpn.com",
        "freemium",
        "free tier; from ~$5/month paid",
        "A real free tier from a company with a track record of fighting requests.",
        "Swiss jurisdiction, audited no-logs, unlimited data on the free tier (fewer countries, slower), Secure Core multihop and Tor over VPN on paid plans. Bundles well with Proton Mail and Drive.",
        "The free tier is deliberately limited and the company is subject to Swiss legal process — it can log less, not nothing."
      ),
      card(
        "Windscribe",
        "https://windscribe.com",
        "freemium",
        "free 10 GB/month; from ~$3/month",
        "A usable free allowance for occasional use.",
        "Generous free data, a build-your-own-plan pricing model, port forwarding and decent protocol support.",
        "Smaller audit history than the three above. Fine for hostile Wi-Fi, not for a threat model."
      ),
    ],
  },
  {
    id: "browsers",
    label: "Browsers",
    blurb:
      "The browser is where most of your life happens and where most tracking happens. Two things matter: blocking trackers, and looking like everyone else (fingerprint resistance).",
    tools: [
      card(
        "Tor Browser",
        "https://www.torproject.org/download/",
        "open source",
        "free",
        "Anonymity on the network, not just privacy from advertisers.",
        "Forces traffic through three relays so no single party sees both you and the destination, and makes every user's fingerprint identical. Use the safest security level for sensitive reading.",
        "Slow, some sites block it, and logging into a personal account inside it destroys the anonymity. Never resize the window thinking it is cosmetic."
      ),
      card(
        "Mullvad Browser",
        "https://mullvad.net/en/browser",
        "open source",
        "free (VPN optional)",
        "Fingerprint resistance without the Tor network.",
        "Built with Tor Project: same anti-fingerprinting patches, no telemetry, tracker blocking on by default, and it does not need a Mullvad subscription. The best everyday privacy browser for most people.",
        "Traffic still goes out over your normal connection, so your IP is visible to sites. Pair it with a VPN if that matters."
      ),
      card(
        "Brave",
        "https://brave.com",
        "open source",
        "free",
        "Drop-in Chromium with privacy defaults.",
        "Blocks ads and trackers out of the box, randomises fingerprints per session, includes its own search and an optional VPN/firewall add-on.",
        "Crypto and rewards features are noise you should switch off, and it is still Chromium — Google's engine, with Google's web influence."
      ),
      card(
        "Firefox (hardened)",
        "https://www.mozilla.org/firefox/",
        "open source",
        "free",
        "Control, extensions and a non-Chromium engine.",
        "With uBlock Origin, strict tracking protection, DNS-over-HTTPS and arkenfox's user.js, Firefox becomes a strong private browser you understand every part of.",
        "Defaults are not enough on their own, and hardening breaks some sites. Budget an evening, then leave it alone."
      ),
    ],
  },
  {
    id: "search",
    label: "Search engines",
    blurb:
      "Your search history is the most honest document about you that exists. Moving it off the largest ad company is one of the highest-value changes on this page.",
    tools: [
      card(
        "DuckDuckGo",
        "https://duckduckgo.com",
        "commercial",
        "free",
        "An easy default that does not build a profile of you.",
        "No search-history profile, tracker blocking in the app and extension, an email-protection alias service, and results good enough for ordinary work.",
        "Results are largely licensed from Bing, so it is not an independent index. It still shows ads, just not targeted at you."
      ),
      card(
        "Brave Search",
        "https://search.brave.com",
        "commercial",
        "free (paid API/Goggles optional)",
        "An independent index with no tracking.",
        "Its own crawler and index rather than a reseller, no user profiling, and Goggles let you apply your own ranking rules.",
        "Index is smaller than Google's for obscure technical queries, and Brave the company is still the intermediary."
      ),
      card(
        "Startpage",
        "https://www.startpage.com",
        "commercial",
        "free",
        "Google-quality results without Google seeing you.",
        "Proxies Google results, strips identifiers, and offers an Anonymous View mode that opens pages through Startpage. Based in the Netherlands.",
        "You are trusting Startpage to be the proxy, and it has changed ownership before. Not for a high-threat model."
      ),
      card(
        "Kagi",
        "https://kagi.com",
        "paid",
        "from $5/month",
        "People who want search that is not the product.",
        "Paid, no ads, no tracking, and you can tune ranking, pin domains and block sites. Genuinely better results for technical work in my experience.",
        "Costs money and requires an account. Free tier is a small monthly query allowance."
      ),
      card(
        "SearXNG (self-hosted)",
        "https://docs.searxng.org",
        "open source",
        "free (hosting cost)",
        "Maximum control and no third-party profile at all.",
        "A metasearch front end you run yourself: it queries many engines, strips identifiers, and keeps no history on anyone's server but yours. One instance can serve a household.",
        "You are the operator now: patches, uptime and abuse handling are yours, and public instances are often rate-limited or blocked."
      ),
    ],
  },
  {
    id: "messaging",
    label: "Messaging",
    blurb:
      "Encryption protects the message. Metadata — who talked to whom, when, from where — is what most investigations actually run on. Choose the app whose metadata it does not keep.",
    tools: [
      card(
        "Signal",
        "https://signal.org",
        "open source",
        "free",
        "The default for private messaging, calls and group chats.",
        "End-to-end encryption by default, sealed sender, disappearing messages, no ad model, and a minimal metadata footprint. The protocol is the one everyone else copies.",
        "Requires a phone number, which is an identifier you may not want to give. Registration lock and a PIN are worth turning on."
      ),
      card(
        "SimpleX Chat",
        "https://simplex.chat",
        "open source",
        "free",
        "No identifiers at all — no phone number, no account ID.",
        "Uses disposable per-contact addresses, so the server does not learn who is talking to whom. Works over Tor, supports files and groups.",
        "Smaller network, fewer contacts will install it, and the UX takes explaining. Use it when the relationship is the sensitive part."
      ),
      card(
        "Session",
        "https://getsession.org",
        "open source",
        "free",
        "Onion-routed messaging without a phone number.",
        "Runs over a decentralised onion network, no phone or email needed, and supports large groups.",
        "Weaker forward-secrecy story than Signal and a smaller security community. Fine for low-stakes pseudonymous coordination."
      ),
      card(
        "Element / Matrix",
        "https://element.io",
        "open source",
        "free (hosting optional)",
        "Communities and organisations that need to run their own server.",
        "Federated, self-hostable, E2EE by default in private rooms, with bridges to other networks. The realistic alternative to Slack or Discord for a group with something to protect.",
        "Metadata is visible to room servers, and encryption is easy to get wrong in large rooms. Bridges weaken the guarantees."
      ),
      card(
        "WhatsApp",
        "https://www.whatsapp.com",
        "commercial",
        "free",
        "Reach, not privacy.",
        "Messages are end-to-end encrypted with the Signal protocol, and that part is real.",
        "Meta collects the social graph, device and usage metadata, and backups are encrypted only if you turn it on. Use it because your family does, and keep the sensitive conversation elsewhere."
      ),
    ],
  },
  {
    id: "email",
    label: "Email & aliases",
    blurb:
      "Email is your identity on the internet. Treat the address you give a shop differently from the one that can reset your bank. Aliases are the single highest-value habit on this page.",
    tools: [
      card(
        "Proton Mail",
        "https://proton.me/mail",
        "freemium",
        "free tier; from ~$4/month",
        "A primary mailbox you do not have to explain.",
        "Swiss, end-to-end encrypted between Proton users, zero-access encryption at rest, aliases and custom domains on paid plans, and a full suite (Drive, Calendar, Pass, VPN).",
        "Subject lines and metadata are not encrypted, and recovery is your responsibility — lose the password and the data is gone by design."
      ),
      card(
        "Tuta",
        "https://tuta.com",
        "freemium",
        "free tier; from ~€3/month",
        "Encrypted mail plus an encrypted calendar at a low price.",
        "German, encrypts messages, contacts and calendars, supports custom domains, and has a strong record of refusing to build backdoors.",
        "No IMAP/POP without a paid bridge, and encrypted subjects break some third-party clients. New accounts are sometimes rate-limited for abuse control."
      ),
      card(
        "Mailbox.org",
        "https://mailbox.org",
        "paid",
        "from ~€1/month",
        "European mail with real IMAP and standards compliance.",
        "German provider with IMAP/SMTP, PGP built in, aliases, and an office suite. Good when you need normal mail protocols and a privacy-respecting host.",
        "Not end-to-end encrypted by default — you get a trustworthy host, not magic. PGP setup is on you."
      ),
      card(
        "Posteo",
        "https://posteo.de",
        "paid",
        "€1/month",
        "Cheap, green, no-log mail with IMAP.",
        "One euro a month, anonymous signup, encryption at rest, two aliases included, and a policy of not logging IP addresses.",
        "No custom domains, and the feature set is deliberately plain."
      ),
      card(
        "SimpleLogin",
        "https://simplelogin.io",
        "freemium",
        "free tier; ~$30/year",
        "Unlimited aliases that forward into your real inbox.",
        "Generate a different address per service, reply from the alias, and kill it when it starts getting spam. Owned by Proton, works with any mail provider.",
        "The forwarder sees your mail in transit. Self-host it if that matters."
      ),
      card(
        "addy.io",
        "https://addy.io",
        "freemium",
        "free tier; ~$12/year",
        "Cheap aliasing, including self-hosting.",
        "Open-source alias forwarding with a free tier, custom domains, and encrypted forwarding options.",
        "Smaller team than SimpleLogin, so audit its uptime record against how much mail you route through it."
      ),
      card(
        "Firefox Relay",
        "https://relay.firefox.com",
        "freemium",
        "free tier; ~$1/month",
        "Aliases with zero new accounts to manage.",
        "Mozilla-run masking addresses that forward to your existing inbox, with a phone-number mask on paid plans.",
        "Free tier caps the number of masks and you cannot reply from all of them."
      ),
    ],
  },
  {
    id: "passwords",
    label: "Passwords & 2FA",
    blurb:
      "Almost every breach you will experience is a reused password or a phished session. One manager and one second factor fix the majority of it, permanently.",
    tools: [
      card(
        "Bitwarden",
        "https://bitwarden.com",
        "open source",
        "free; $10/year premium",
        "The default password manager: free, audited, everywhere.",
        "Open source, end-to-end encrypted vault, browser and mobile apps, secure sharing, passkeys, and self-hosting if you want it. The free tier covers individuals completely.",
        "Browser-extension autofill is a phishing surface — check the domain before you let it fill."
      ),
      card(
        "KeePassXC",
        "https://keepassxc.org",
        "open source",
        "free",
        "A vault that never touches a cloud you do not control.",
        "A local encrypted database file you sync however you like (Syncthing, USB, your own server), with browser integration, TOTP and hardware-key challenge-response.",
        "Sync is your problem, and losing the file without a backup means losing every account."
      ),
      card(
        "1Password",
        "https://1password.com",
        "paid",
        "$3/month",
        "Households and teams that need it to just work.",
        "Polished apps, excellent sharing, travel mode that removes vaults from your devices before a border crossing, watchtower breach alerts, and a strong security record.",
        "Closed source and cloud-only. You are trusting a company, which is a reasonable trade for many people."
      ),
      card(
        "Aegis Authenticator",
        "https://getaegis.app",
        "open source",
        "free",
        "TOTP codes on Android, encrypted and exportable.",
        "Encrypted local vault, import from almost anything, exportable backups, icons and folders. The standard Android answer.",
        "No cloud sync — keep an encrypted export somewhere safe or you will lose access."
      ),
      card(
        "Ente Auth",
        "https://ente.io/auth/",
        "open source",
        "free",
        "TOTP codes that sync across phone and desktop.",
        "End-to-end encrypted sync, web and desktop apps, import/export, and the same team's encrypted photo storage if you want a single vendor.",
        "Younger project than the others; verify its export works before you rely on it."
      ),
      card(
        "YubiKey / Nitrokey",
        "https://www.yubico.com",
        "hardware",
        "from ~$25",
        "The accounts that would ruin your week if they were taken.",
        "Phishing-resistant FIDO2/WebAuthn for email, password manager, cloud and banking. Buy two: one on your keys, one offline.",
        "Support varies by service, and losing both keys without recovery codes locks you out. Store the recovery codes offline."
      ),
    ],
  },
  {
    id: "network",
    label: "DNS & network",
    blurb:
      "DNS tells your resolver every site you visit. Encrypting it and filtering it is cheap, reversible, and stops a lot of background tracking before a page even loads.",
    tools: [
      card(
        "NextDNS",
        "https://nextdns.io",
        "freemium",
        "free 300k queries/month; ~$2/month",
        "Per-device filtering with real logs you control.",
        "Encrypted DNS (DoH/DoT) with blocklists, per-device profiles, parental and security filters, and query logs you can inspect or turn off.",
        "The resolver sees your queries — that is the deal. Choose a retention setting deliberately."
      ),
      card(
        "Quad9",
        "https://quad9.net",
        "nonprofit",
        "free",
        "Malware blocking with no strings and no account.",
        "A Swiss non-profit resolver that blocks known-malicious domains, does not log IPs, and supports DoH/DoT/DoQ.",
        "Blocking is security-focused, not ad-focused. No per-device controls."
      ),
      card(
        "Mullvad DNS",
        "https://mullvad.net/en/help/dns-over-https-and-dns-over-tls",
        "paid",
        "included with Mullvad",
        "Ad and tracker blocking without another account.",
        "Free encrypted DNS endpoints including ad-blocking variants, usable even without a subscription, with no logging.",
        "Little configuration; you take the defaults or nothing."
      ),
      card(
        "Pi-hole / AdGuard Home",
        "https://pi-hole.net",
        "open source",
        "free (hardware cost)",
        "A whole-household block that you own.",
        "Runs on a Raspberry Pi, blocks ads and trackers network-wide, gives per-client stats, and pairs with unbound for local resolution.",
        "You are the sysadmin, and a single Pi is a single point of failure. DNS blocking never sees encrypted-SNI or IP-direct traffic."
      ),
    ],
  },
  {
    id: "storage",
    label: "Storage, notes & files",
    blurb:
      "Cloud storage is the easiest place to lose control of a document, because sync clients happily mirror it onto four devices and a share link. Encrypt before it leaves the machine.",
    tools: [
      card(
        "Proton Drive",
        "https://proton.me/drive",
        "freemium",
        "free 5 GB; paid tiers",
        "Encrypted storage that already lives beside your mail.",
        "End-to-end encrypted files and photos, share links with expiry and passwords, and a Windows client with on-demand sync.",
        "Linux support is newer and thinner, and the free tier is small."
      ),
      card(
        "Filen",
        "https://filen.io",
        "freemium",
        "free 10 GB; from ~€1/month",
        "Cheap zero-knowledge storage with a generous free tier.",
        "Client-side encryption, German servers, desktop and mobile sync, and lifetime plans if you prefer one payment.",
        "Smaller company; keep a local copy of anything irreplaceable."
      ),
      card(
        "Cryptomator",
        "https://cryptomator.org",
        "open source",
        "free (mobile app paid)",
        "Encrypting a cloud you already use.",
        "Creates an encrypted vault inside Dropbox, OneDrive, Google Drive or any folder: the provider stores ciphertext and cannot read filenames or contents.",
        "Per-file encryption is slower on huge libraries, and losing the vault password loses everything."
      ),
      card(
        "Standard Notes",
        "https://standardnotes.com",
        "freemium",
        "free; ~$90/year",
        "Notes and writing that stay encrypted end to end.",
        "End-to-end encrypted notes and files, open source clients, long-term data format, and self-hosting available.",
        "The paid tier gates the useful extras, and it is not a document editor for complex layouts."
      ),
      card(
        "Notesnook",
        "https://notesnook.com",
        "freemium",
        "free; ~$50/year",
        "An Evernote-shaped app with real encryption.",
        "End-to-end encrypted notebooks, tags, reminders and web clipper, open source, with importers from the mainstream apps.",
        "Newer than the incumbents and smaller; export regularly."
      ),
    ],
  },
  {
    id: "payments",
    label: "Payments & identity",
    blurb:
      "Money is the hardest thing to keep private, because every payment carries a legal identity somewhere. What you can do is stop merchants and data brokers from joining the dots between your purchases.",
    tools: [
      card(
        "Privacy.com",
        "https://privacy.com",
        "freemium",
        "free tier; paid plans",
        "Virtual cards that limit what a merchant can charge or leak.",
        "Generate a card per merchant with a spend cap, pause or burn it after use. Stops subscription creep and makes a breached merchant's data useless.",
        "US only, and it is a card issuer — it sees your purchases by design."
      ),
      card(
        "Apple Card virtual numbers",
        "https://www.apple.com/apple-card/",
        "commercial",
        "free (US)",
        "Per-merchant virtual numbers without a new account.",
        "The Wallet app issues a new virtual card number per merchant, so a leaked number is disposable.",
        "Apple sees the transaction data, and availability is region-locked."
      ),
      card(
        "Cash and gift cards",
        "https://www.eff.org",
        "n/a",
        "n/a",
        "Purchases with no data trail at all.",
        "For a small set of high-sensitivity purchases, cash in person is still the most private instrument ever invented. Prepaid cards bought with cash extend it online.",
        "Inconvenient, sometimes impossible, and some prepaid cards require registration. Use deliberately, not religiously."
      ),
      card(
        "Data-broker removal services",
        "https://joindeleteme.com",
        "paid",
        "from ~$100/year",
        "Shrinking the dossier already published about you.",
        "DeleteMe, Kanary and EasyOptOuts submit and re-submit removals to hundreds of brokers on a schedule. Doing it manually works and takes a weekend, then an hour a quarter.",
        "Removal is not permanent — brokers re-list from public records. Treat it as maintenance, not a one-off."
      ),
    ],
  },
];

export const HYGIENE = [
  {
    id: "accounts",
    title: "Account hygiene",
    body: "Most exposure is old accounts you forgot, each holding a password you reused. Audit once, then make new accounts cheap to abandon.",
    steps: [
      "Search your mailboxes for “welcome to”, “verify your email” and “password reset” to find every service you ever joined.",
      "Delete the ones you do not use. Deletion request first, then wipe the mailbox label.",
      "Give every new account a unique alias from SimpleLogin, addy.io or Relay, and a unique generated password.",
      "Set up a second factor on anything that can move money, hold identity documents or reset other accounts. Hardware key where supported, TOTP where not.",
      "Check haveibeenpwned.com quarterly and rotate anything that appears in a new breach.",
    ],
  },
  {
    id: "device",
    title: "Device hygiene",
    body: "A locked, updated, encrypted device is the floor. Everything else builds on it.",
    steps: [
      "Full-disk encryption on, screen lock with a long passcode (not a four-digit PIN) and biometrics only where the legal risk is low.",
      "Automatic updates on, and reboot when the OS asks. Most exploited bugs are patched months before they are used.",
      "Audit app permissions: location to “while using”, microphone and camera to nothing you cannot name, contacts and photos restricted.",
      "Reset the advertising ID and turn off personalised ads at the OS level, then again inside each app that has its own setting.",
      "Turn off cloud photo sync for anything sensitive, or use an E2EE provider. Check what is already backed up.",
      "Enable “find my device” and a remote wipe, and know how to trigger it without unlocking.",
    ],
  },
  {
    id: "browsing",
    title: "Browsing hygiene",
    body: "Blocking and compartmentalising beats private modes. Incognito only stops your own history being written; the network still sees everything.",
    steps: [
      "One browser for logged-in life, a second profile (or Mullvad Browser) for everything you would not want joined to your name.",
      "uBlock Origin in the everyday browser; check its filter lists are actually enabled.",
      "Default search engine changed, and site permissions set to ask for camera, mic and location.",
      "Clear the third-party cookie jar, then use containers or profiles per identity instead of trusting a “reject all” banner.",
      "Never open a link from a message in the same browser profile that holds the account the message came from.",
    ],
  },
  {
    id: "money",
    title: "Money & identity hygiene",
    body: "Financial identity is where privacy and fraud overlap: the same data that profiles you enables a SIM swap or a new account in your name.",
    steps: [
      "Freeze your credit at Equifax, Experian and TransUnion. Free, reversible, and it blocks most new-account fraud.",
      "Set a PIN with your mobile carrier, add a port-freeze or number lock, and move any 2FA that uses SMS to an app or key.",
      "File an IRS Identity Protection PIN if you are in the US; it stops refund fraud.",
      "Use virtual cards for subscriptions and one-off merchants, with a cap.",
      "Keep tax, medical and identity documents in an encrypted vault, not in a synced Desktop folder.",
    ],
  },
  {
    id: "network",
    title: "Home network hygiene",
    body: "One flat network means a compromised smart bulb can see your laptop. Segmentation is twenty minutes of work and lasts years.",
    steps: [
      "Change the router admin password, disable WPS and UPnP, and turn off remote administration.",
      "Put IoT devices on a guest or separate SSID/VLAN with client isolation on.",
      "Encrypted DNS for the whole house: NextDNS, Quad9 or a local Pi-hole.",
      "Keep router firmware current, or flash OpenWrt if the vendor has abandoned it.",
      "Randomise MAC addresses on phones and laptops for networks you do not own.",
    ],
  },
  {
    id: "backups",
    title: "Backups & recovery",
    body: "Privacy setups fail by data loss more often than by attack. An unrecoverable encrypted disk is not a win.",
    steps: [
      "Three copies, two media, one off-site — and at least one encrypted copy you can restore without a network.",
      "Store recovery codes, the vault password and the disk-encryption key offline, on paper, somewhere you can reach without your phone.",
      "Test a restore once a year. An untested backup is a rumour.",
      "Keep an offline export of your password vault and your 2FA seeds.",
      "For the highest tier, keep a bootable encrypted USB with the tools you would need after a compromise.",
    ],
  },
];

export const SETUPS = [
  {
    id: "baseline",
    title: "The two-hour baseline",
    time: "2 hours",
    forWhom: "Everyone. This is the tier that pays for itself in a single breached merchant.",
    tone: "mint",
    steps: [
      "Install Bitwarden (or KeePassXC) and import every saved browser password. Turn on 2FA for the vault itself.",
      "Change the passwords for your mail, bank and phone account to generated ones, then work outward.",
      "Add TOTP to mail and banking with Aegis or Ente Auth; print the recovery codes.",
      "Turn on disk encryption and automatic updates on every device you own.",
      "Install uBlock Origin, switch the default search engine, and set DuckDuckGo or Brave as the browser default.",
      "Create aliases for the ten services that email you most, and change those accounts over.",
      "Freeze your credit and set a carrier PIN.",
    ],
    limits:
      "This tier stops credential reuse, casual tracking and most account-takeover fraud. It does not hide your IP, your name or your purchase history.",
  },
  {
    id: "degoogle",
    title: "The weekend de-Google",
    time: "6–10 hours, then maintenance",
    forWhom: "People whose main exposure is the ad-and-profile economy rather than a person.",
    tone: "azure",
    steps: [
      "Open a Proton or Tuta mailbox, then forward old mail for 90 days so nothing important is missed.",
      "Move calendars, contacts and files: Proton Calendar/Drive, or Filen plus Cryptomator for the bulky archive.",
      "Move photos to Ente or Proton Drive with E2EE, and delete the originals from Google Photos only after verifying the copy.",
      "Switch browser to Mullvad Browser or hardened Firefox, search to Brave or Kagi, and DNS to NextDNS with an ad-blocking profile.",
      "Export and delete the Google account's history: location, YouTube, web and app activity, then set auto-delete to the shortest window.",
      "Update the recovery address on every account that still points at the old mailbox, then delete the old one.",
    ],
    limits:
      "You have reduced the profile, not disappeared. Your phone number, your payment cards and your friends' contact books still link back to you.",
  },
  {
    id: "compartment",
    title: "The compartmented workstation",
    time: "One evening plus a weekend of migration",
    forWhom: "Writers, researchers and organisers with one sensitive role in an otherwise normal life.",
    tone: "violet",
    steps: [
      "Create a separate OS user account (or VM) for the sensitive work, with its own browser profile and its own vault in the password manager.",
      "Use a dedicated mailbox and phone number for that identity — a second SIM, a VoIP number where accepted, never your primary.",
      "Move the sensitive conversations to Signal or SimpleX, and keep them out of the everyday apps entirely.",
      "Encrypt the working folder (VeraCrypt or gocryptfs) and scrub metadata before anything leaves the machine: mat2 for files, exiftool for photos and PDFs.",
      "Keep an offline encrypted backup of that identity's data, separate from the everyday backup.",
      "Write the rule down: what may cross between identities. The rule is the security control; the tools only enforce it.",
    ],
    limits:
      "Compartmentalisation fails through the human, not the software: the same writing style, the same photo, the same login from both identities. Keep the separation boring and habitual.",
  },
  {
    id: "travel",
    title: "The travel and hostile-network kit",
    time: "3 hours to build, 10 minutes per trip",
    forWhom: "Border crossings, conferences, protests, anywhere the network or the device may be out of your control.",
    tone: "amber",
    steps: [
      "Build a Tails USB with a persistent volume only if you truly need one; test it boots on the machine you will use.",
      "Create a travel phone: minimal apps, no personal accounts, no biometric unlock, and a number that is not your primary.",
      "Before travel, sign out of cloud accounts on the laptop and remove local copies of anything you would not hand over.",
      "Carry a Faraday bag for the phone you are not using, and power devices fully off rather than leaving them in standby.",
      "Use Mullvad or Proton VPN on every untrusted network, and never join a captive portal without it.",
      "Assume any device that crosses a border may be imaged: log out of sessions afterwards and rotate the passwords for anything that was on it.",
    ],
    limits:
      "No software defeats a compelled unlock in every jurisdiction. The kit reduces what is on the device, which is the part you control.",
  },
  {
    id: "hostile",
    title: "The high-risk build",
    time: "A week, and ongoing discipline",
    forWhom: "People facing a funded, targeted adversary. Do this with a human who has done it before.",
    tone: "ember",
    steps: [
      "Install Qubes OS on hardware with IOMMU, and keep a separate machine for ordinary life. Never mix the two roles on one device.",
      "Route sensitive work through Whonix qubes so Tor is enforced below the application.",
      "Build a pseudonymous identity with no shared attributes: separate mailbox, separate payment (cash or Monero), separate writing voice, no reused photo or username.",
      "Hardware keys for every account that supports them, two keys, one held off-site.",
      "Physical routine: screen privacy, no sensitive calls in public, a checked routine for device seizure, and a person who knows what to do if you go quiet.",
      "Review the threat model quarterly with someone external. Self-assessment stops noticing its own habits.",
    ],
    limits:
      "This tier is a lifestyle, not a purchase. If you cannot sustain it, the compartmented tier done consistently is safer than the hostile tier done sporadically.",
  },
];

export const TACTICS = [
  {
    id: "compartmentalisation",
    title: "Compartmentalise by role, not by app",
    body: "One identity per role — personal, work, sensitive — each with its own mailbox, number, browser profile and vault. The point is that a failure in one cannot enumerate the others. Tools do not enforce this; your routine does.",
  },
  {
    id: "pseudonymity",
    title: "Pseudonymity leaks through style, not names",
    body: "A pseudonym fails when two accounts share a timezone pattern, a turn of phrase, a photo, a username fragment or a payment method. Write differently, post at different hours, never reuse an avatar, and keep the pseudonymous account off your home network if the adversary is serious.",
  },
  {
    id: "metadata",
    title: "Strip metadata before anything leaves",
    body: "Photos carry GPS and device serials, PDFs carry author and software, Office files carry revision history. Run mat2 or exiftool before uploading, screenshot instead of sharing a document where you can, and remember that a screenshot of a document still shows your desktop if you are careless.",
  },
  {
    id: "brokers",
    title: "Run the broker-removal loop",
    body: "Search your own name, address and phone number quarterly. File removals with the big brokers directly, use DeleteMe or EasyOptOuts for the long tail, and expect re-listing. Google's “results about you” removes the search surface while the underlying record stays — both matter.",
  },
  {
    id: "sim",
    title: "Close the SIM-swap path",
    body: "Your phone number is a skeleton key. Set a carrier PIN and a port freeze, move 2FA off SMS, remove the number from accounts that allow it, and treat any unexpected “your number is being transferred” message as an emergency.",
  },
  {
    id: "fingerprint",
    title: "Blend in, do not stand out",
    body: "Fingerprinting measures how unusual your browser is: fonts, canvas, screen size, extensions, timezone. Tor Browser and Mullvad Browser make everyone identical on purpose. Hardening a normal browser too aggressively can make you more unique, not less.",
  },
  {
    id: "deletion",
    title: "Deletion is a process, not a button",
    body: "Delete the account, then the app, then the OAuth grant, then the mailbox alias. Check the service's actual retention window, export what you need first, and re-check in 30 days — “deleted” accounts frequently reappear as “reactivate”.",
  },
  {
    id: "phishing",
    title: "Assume the login page is fake",
    body: "Most account compromise is a convincing page, not a broken cipher. Reach sites by typing the domain or from a bookmark, check the domain in the password manager's autofill prompt, and prefer hardware keys — they are the only factor that checks the site's real origin.",
  },
  {
    id: "location",
    title: "Location is the highest-resolution leak",
    body: "Turn off location history at the OS and account level, set every app to “while using”, review the Google and Apple timelines and delete them, and remember that a photo's EXIF or a Wi-Fi network name can place you as precisely as GPS.",
  },
  {
    id: "physical",
    title: "Physical access ends the argument",
    body: "Encryption protects a powered-off device with a strong passcode; it does not survive a device left unlocked or an adversary who can compel the passcode. Power off rather than standby, know your jurisdiction's rules, and keep the sensitive data off the device you carry daily.",
  },
];

export const MYTHS = [
  {
    claim: "A VPN makes me anonymous.",
    reality:
      "It changes who sees your IP. Cookies, logins, browser fingerprints and your own behaviour still identify you. Anonymity needs Tor plus discipline.",
  },
  {
    claim: "Incognito is private browsing.",
    reality:
      "It stops the local browser writing history. Your ISP, your employer, the sites and your DNS resolver see everything exactly as before.",
  },
  {
    claim: "I have nothing to hide.",
    reality:
      "Privacy is not about secrets. It is about who gets to make inferences about your health, finances, relationships and politics — and whether you consented to that.",
  },
  {
    claim: "Free apps are fine if the app is popular.",
    reality:
      "Popular free apps are usually the ones with the most complete data about you. The business model, not the popularity, decides the outcome.",
  },
  {
    claim: "Deleting the app deletes the data.",
    reality:
      "Deleting the app deletes the client. The account, the backup, the broker copy and the analytics events all persist until you request deletion separately.",
  },
  {
    claim: "PGP solves email privacy.",
    reality:
      "PGP protects the body if both sides use it correctly. It does nothing for subject lines, metadata, or the fact that your provider still knows who you talk to.",
  },
];

export const PRIVACY_SOURCES = [
  {
    title: "EFF Surveillance Self-Defense",
    kind: "guide",
    url: "https://ssd.eff.org",
    note: "The best plain-language threat modelling and tool guidance anywhere. Start with the threat-model chapter.",
  },
  {
    title: "Privacy Guides",
    kind: "guide",
    url: "https://www.privacyguides.org",
    note: "Community-maintained recommendations with criteria and threat models attached — the closest thing to a reference standard for consumer tools.",
  },
  {
    title: "Tactical Tech — Data Detox Kit",
    kind: "course",
    url: "https://datadetoxkit.org",
    note: "Short, practical exercises for people who are not technical. Good for family and colleagues.",
  },
  {
    title: "Tor Project — support and training",
    kind: "guide",
    url: "https://support.torproject.org",
    note: "How Tor actually works, what it does not protect, and the operational mistakes that deanonymise people.",
  },
  {
    title: "Citizen Lab",
    kind: "research",
    url: "https://citizenlab.ca",
    note: "Peer-reviewed investigations of spyware and censorship. Read the methodology sections — they show how real targeting works.",
  },
  {
    title: "Freedom of the Press Foundation",
    kind: "guide",
    url: "https://freedom.press/digisec",
    note: "Digital-security guides written for journalists and sources, which is to say for people with an actual adversary.",
  },
  {
    title: "Access Now Digital Security Helpline",
    kind: "support",
    url: "https://www.accessnow.org/help/",
    note: "Free, 24/7 incident response for civil-society organisations and activists under active attack.",
  },
  {
    title: "Michael Bazzell — Extreme Privacy",
    kind: "book",
    url: "https://inteltechniques.com/book7.html",
    note: "The most detailed practical book on removing yourself from the data economy. Paid, updated often.",
  },
  {
    title: "NIST Privacy Framework",
    kind: "standard",
    url: "https://www.nist.gov/privacy-framework",
    note: "The organisational counterpart: how a team should inventory and govern personal data.",
  },
  {
    title: "Have I Been Pwned",
    kind: "tool",
    url: "https://haveibeenpwned.com",
    note: "Check which breaches your addresses appear in, and subscribe to notifications for the ones that matter.",
  },
];

const flattenTools = () => [
  ...OS_GROUPS.flatMap((g) => g.tools),
  ...TOOL_GROUPS.flatMap((g) => g.tools),
];

const AI_TOOLS = AI_GROUPS.flatMap((g) => g.tools);

export const PRIVACY_STATS = {
  groups: OS_GROUPS.length + TOOL_GROUPS.length + AI_GROUPS.length,
  brands: flattenTools().length + AI_TOOLS.length,
  ai: AI_TOOLS.length,
  setups: SETUPS.length,
  tactics: TACTICS.length + HYGIENE.length,
  sources: PRIVACY_SOURCES.length,
};

// Flat, searchable view for the command palette and the full-text search page.
export const PRIVACY_SEARCH = [
  ...OS_GROUPS.flatMap((g) =>
    g.tools.map((t) => ({
      id: `os-${g.id}-${t.name}`,
      title: `${t.name} — ${g.label}`,
      sub: "privacy · operating system",
      body: `${t.bestFor} ${t.note} ${t.caveat}`,
    }))
  ),
  ...TOOL_GROUPS.flatMap((g) =>
    g.tools.map((t) => ({
      id: `tool-${g.id}-${t.name}`,
      title: `${t.name} — ${g.label}`,
      sub: `privacy · ${g.label.toLowerCase()}`,
      body: `${t.bestFor} ${t.note} ${t.caveat} ${g.blurb}`,
    }))
  ),
  ...HYGIENE.map((h) => ({
    id: `hyg-${h.id}`,
    title: h.title,
    sub: "privacy · hygiene",
    body: `${h.body} ${(h.steps || []).join(" ")}`,
  })),
  ...SETUPS.map((s) => ({
    id: `setup-${s.id}`,
    title: s.title,
    sub: "privacy · setup",
    body: `${s.forWhom} ${(s.steps || []).join(" ")} ${s.limits}`,
  })),
  ...TACTICS.map((t) => ({
    id: `tac-${t.id}`,
    title: t.title,
    sub: "privacy · tactic",
    body: t.body,
  })),
  ...AI_GROUPS.flatMap((g) =>
    g.tools.map((t) => ({
      id: `ai-${g.id}-${t.name}`,
      title: `${t.name} — private AI`,
      sub: `privacy · ai · ${g.label.toLowerCase()}`,
      body: `${t.what} ${t.pros.join(" ")} ${t.cons.join(" ")} privacy ${t.privacy}/5, security ${t.security}/5`,
    }))
  ),
];