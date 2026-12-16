// The long list: every brand and control worth knowing, labelled with what it is
// for (privacy, security, or both) and the highest threat level it still holds
// at on its own. The ladder that defines those levels lives in privacy-levels.js.

const b = (name, category, kind, level, what) => ({ name, category, kind, level, what });

export const BRAND_TABLE = [
  // Phones
  b("GrapheneOS", "Phone OS", "both", 3, "Hardened Android with per-app network and sensor control, verified boot and fast patches. The strongest mobile answer short of not carrying a phone."),
  b("iOS with Advanced Data Protection", "Phone OS", "both", 3, "Strong defaults and end-to-end iCloud backups once ADP is on. Apple still controls the platform and the app review."),
  b("CalyxOS", "Phone OS", "both", 2, "De-Googled Android with an easier curve than GrapheneOS. Good ordinary phone behaviour without the data flow."),
  b("/e/OS", "Phone OS", "both", 2, "Widest de-Googled device list, uneven quality per device. Worth it mainly to keep older hardware patched."),
  b("Stock Android", "Phone OS", "both", 1, "Settings reduce the flow, they do not stop it. The OS is built to profile you."),
  b("Burner phone paid in cash", "Phones", "privacy", 3, "A separate device and number with no name attached. Defeats account linking, not cell-site records."),

  // Desktops
  b("Qubes OS", "Desktop OS", "both", 5, "Compartmentalisation by virtual machine, with a visible boundary per task. Maximum isolation, maximum friction."),
  b("Tails", "Desktop OS", "privacy", 4, "Amnesic live OS that forces Tor and wipes RAM. Excellent for one job, poor as a computer you live in."),
  b("Whonix", "Desktop OS", "privacy", 4, "A workstation with no route to the network except a Tor gateway. Application leaks cannot reveal your IP."),
  b("OpenBSD", "Desktop OS", "both", 4, "Secure by default with a small, audited codebase and W^X enforced. Fewer conveniences, fewer surprises."),
  b("Fedora Silverblue", "Desktop OS", "both", 3, "Read-only image-based base with Flatpak apps and SELinux. A bad update is one reboot from being rolled back."),
  b("Debian", "Desktop OS", "both", 3, "Boring, auditable, supported for years, no telemetry. The least surprising Linux there is."),
  b("Pop!_OS", "Desktop OS", "both", 2, "Full-disk encryption at install, no telemetry, mainstream Ubuntu patches. A good default, not a hardened answer."),
  b("Arch with manual hardening", "Desktop OS", "both", 3, "You build the security model yourself: minimal packages, LUKS, AppArmor, no services you cannot name."),
  b("macOS with FileVault", "Desktop OS", "both", 2, "Strong sandbox and sane defaults inside a closed platform. Local-only accounts take deliberate setup."),
  b("Windows 11 hardened", "Desktop OS", "both", 1, "Local account, BitLocker, advertising ID off, sensitive work in a VM. Assume Microsoft sees the rest."),

  // Browsers
  b("Tor Browser", "Browser", "privacy", 4, "Three relays, identical fingerprints for every user, traffic-analysis resistance. Slow and blocked by some sites."),
  b("Mullvad Browser", "Browser", "privacy", 3, "Tor Project anti-fingerprinting without the Tor network. The best everyday privacy browser for most people."),
  b("LibreWolf", "Browser", "privacy", 3, "Firefox with the hardening pre-applied and telemetry stripped. Fewer decisions, fewer places to get it wrong."),
  b("Firefox + arkenfox user.js", "Browser", "privacy", 3, "A browser you understand every part of. Budget an evening, then leave it alone."),
  b("Brave", "Browser", "privacy", 2, "Tracker blocking and per-session fingerprint randomisation out of the box, on Google's engine."),
  b("Safari with ITP", "Browser", "privacy", 2, "Good default tracking prevention and no third-party cookie jar, inside Apple's ecosystem."),
  b("Chromium", "Browser", "privacy", 1, "No tracking protection by default and the engine Google shapes. Fine only when a site demands it."),
  b("Microsoft Edge", "Browser", "privacy", 1, "Telemetry-heavy with its own ad platform. Not a privacy choice, despite the settings page."),

  // Extensions
  b("uBlock Origin", "Extension", "both", 2, "Blocks ad and tracker scripts, which also removes a large share of real-world exploit delivery."),
  b("NoScript", "Extension", "security", 3, "Default-deny script execution. Stops a class of drive-by compromise at the cost of a broken web."),
  b("CanvasBlocker", "Extension", "privacy", 3, "Spoofs canvas, audio and font fingerprint surfaces. Can make you more unique if configured carelessly."),
  b("JShelter", "Extension", "privacy", 3, "Blunts fingerprinting APIs and mitigates side-channel scripts. Some sites break."),
  b("ClearURLs", "Extension", "privacy", 2, "Strips tracking parameters from links before the request leaves the browser."),
  b("LocalCDN", "Extension", "privacy", 2, "Serves common libraries locally so the CDN cannot see every site you visit."),
  b("Privacy Badger", "Extension", "privacy", 2, "Learns and blocks third parties that track across sites. Weaker than a filter list, useful as a second net."),
  b("Cookie AutoDelete", "Extension", "privacy", 2, "Clears cookies for sites you close. Reduces cross-site joins without logging you out of everything."),

  // Search
  b("DuckDuckGo", "Search", "privacy", 2, "No search profile, tracker blocking and an alias service. Results are largely licensed from Bing."),
  b("Brave Search", "Search", "privacy", 2, "An independent index with no user profiling. Smaller than Google for obscure technical queries."),
  b("Startpage", "Search", "privacy", 2, "Proxies Google results and strips identifiers. You trust the proxy, and it has changed owners before."),
  b("Kagi", "Search", "privacy", 3, "Paid search with no ads and no tracking, plus ranking you control. Costs money and requires an account."),
  b("SearXNG", "Search", "privacy", 3, "Self-hosted metasearch that keeps no history anywhere but your server. You are the operator now."),
  b("Google Search", "Search", "privacy", 1, "The most complete profile of intent ever assembled. Use it signed out and expect to be fingerprinted anyway."),

  // Network path
  b("Mullvad VPN", "VPN", "privacy", 3, "Audited no-logs, account numbers instead of identities, cash accepted. Hides traffic from the local network, not from the destination."),
  b("IVPN", "VPN", "privacy", 3, "Audited no-logs with anonymous account IDs and a transparency record. Smaller fleet than the giants."),
  b("Proton VPN", "VPN", "privacy", 3, "Swiss jurisdiction, audited no-logs, a real free tier and multihop on paid plans."),
  b("Windscribe", "VPN", "privacy", 2, "Usable free allowance and build-your-own pricing. Shorter audit history than the three above."),
  b("WireGuard (self-hosted)", "VPN", "security", 3, "Your own tunnel to your own network. Removes third parties entirely and puts the ops on you."),
  b("Tailscale / Headscale", "VPN", "security", 3, "Mesh access to your machines with device identity. Headscale keeps the control plane yours."),
  b("Tor", "Network", "privacy", 4, "Layered relays so no single party sees both ends. Defeated by logging into your own account, not by breaking the crypto."),
  b("Tor bridges and Snowflake", "Network", "privacy", 4, "Unlisted entry points for networks that block Tor outright. Slower, and still needs discipline."),

  // DNS
  b("NextDNS", "DNS", "both", 2, "Encrypted DNS with per-device profiles, blocklists and logs you control. The resolver sees your queries, so set retention deliberately."),
  b("Quad9", "DNS", "both", 2, "Swiss non-profit resolver that blocks malicious domains and does not log IPs. Security-focused, not ad-focused."),
  b("Mullvad DNS", "DNS", "privacy", 2, "Free encrypted endpoints with ad-blocking variants and no logging. Little configuration, take the defaults."),
  b("Pi-hole / AdGuard Home", "DNS", "both", 2, "Whole-household blocking you own, with per-client stats. A single Pi is a single point of failure."),
  b("Unbound (self-hosted)", "DNS", "privacy", 3, "Your own recursive resolver, so no upstream sees the full query set. Needs care to avoid being an open resolver."),
  b("Cloudflare 1.1.1.1", "DNS", "privacy", 2, "Fast, encrypted and logged minimally for a day. A large company still sits in the middle."),
  b("Google Public DNS", "DNS", "privacy", 1, "Fast and free, and it feeds the company that already knows the most about you."),

  // Passwords and factors
  b("Bitwarden", "Passwords", "both", 3, "Open source, audited, end-to-end encrypted vault that is free for individuals. Autofill is still a phishing surface."),
  b("KeePassXC", "Passwords", "both", 4, "A local encrypted database you sync however you like. Losing the file without a backup loses everything."),
  b("Vaultwarden (self-hosted)", "Passwords", "both", 4, "Bitwarden-compatible server you run yourself. No vendor in the path, all the patching on you."),
  b("1Password", "Passwords", "both", 3, "Polished apps, travel mode and breach alerts. Closed source and cloud-only, which is a reasonable trade."),
  b("Proton Pass", "Passwords", "both", 3, "Encrypted vault with alias generation built in. Newer than the incumbents."),
  b("Aegis Authenticator", "2FA app", "both", 4, "Encrypted local TOTP vault with exportable backups. No sync, so keep an encrypted export somewhere safe."),
  b("Ente Auth", "2FA app", "both", 3, "End-to-end encrypted TOTP sync across phone and desktop. Verify the export before you rely on it."),
  b("YubiKey (FIDO2)", "Hardware auth", "both", 4, "Phishing-resistant second factor that checks the origin before it signs. Buy two and register both everywhere."),
  b("Nitrokey", "Hardware auth", "both", 4, "Open-firmware security keys with the same FIDO2 guarantees. Smaller ecosystem, more auditability."),
  b("OnlyKey", "Hardware auth", "both", 4, "A key with a PIN entered on the device itself. Useful where you cannot trust the host keyboard."),
  b("Platform passkeys", "Accounts", "both", 3, "Phishing-resistant and synced for convenience. Bound to the platform account that holds them."),
  b("SMS one-time codes", "Accounts", "security", 1, "Interceptable by SIM swap and by anyone who can read the message. Move off it before you change anything else."),

  // Email
  b("Proton Mail", "Email", "privacy", 3, "Swiss jurisdiction, end-to-end encryption between Proton users, aliases and custom domains. Metadata still exists."),
  b("Tuta", "Email", "privacy", 3, "German provider encrypting messages, contacts and calendars. No IMAP without a paid bridge."),
  b("Mailbox.org", "Email", "privacy", 3, "Real IMAP and standards compliance with PGP built in. A trustworthy host, not magic."),
  b("Posteo", "Email", "privacy", 3, "One euro a month, anonymous signup, no IP logging. Deliberately plain, no custom domains."),
  b("Gmail", "Email", "privacy", 1, "Free, excellent, and the anchor of an advertising profile. Assume it is read by a machine."),
  b("Outlook", "Email", "privacy", 1, "Enterprise controls exist, consumer defaults do not. Same caution as any ad-funded mailbox."),
  b("SimpleLogin", "Email alias", "privacy", 3, "A different address per service, replyable, killable. The forwarder sees mail in transit."),
  b("addy.io", "Email alias", "privacy", 3, "Open-source alias forwarding with self-hosting. Smaller team, so weigh its uptime record."),
  b("Firefox Relay", "Email alias", "privacy", 2, "Mozilla-run masks with zero new accounts to manage. The free tier caps how many you get."),
  b("Apple Hide My Email", "Email alias", "privacy", 2, "Masks generated inside iCloud. Convenient, and tied to the Apple account you are trying to separate from."),
  b("GnuPG (PGP)", "Email", "privacy", 3, "Protects the body if both sides use it correctly. Does nothing for subject lines or metadata."),

  // Messaging
  b("Signal", "Messaging", "privacy", 3, "End-to-end by default, sealed sender, minimal metadata, disappearing messages. Needs a phone number."),
  b("SimpleX Chat", "Messaging", "privacy", 4, "No identifiers at all: disposable per-contact addresses mean the server cannot build a graph."),
  b("Session", "Messaging", "privacy", 3, "Onion-routed messaging with no phone number. Weaker forward secrecy than Signal."),
  b("Element / Matrix", "Messaging", "privacy", 3, "Federated and self-hostable with E2EE in private rooms. Room servers still see metadata."),
  b("Briar", "Messaging", "privacy", 4, "Peer-to-peer over Tor or local Wi-Fi, no server to seize. Syncs only when both devices are online."),
  b("Threema", "Messaging", "privacy", 3, "Paid, Swiss, no phone number required. Small network, strong posture."),
  b("Wire", "Messaging", "privacy", 3, "E2EE with a business tier and audit history. Metadata retention differs by plan."),
  b("WhatsApp", "Messaging", "privacy", 2, "The encryption is real. The social graph, device and usage metadata are Meta's."),
  b("Telegram", "Messaging", "privacy", 1, "Cloud chats are not end-to-end, and the default is cloud. Secrets mode is opt-in and device-bound."),
  b("Slack", "Messaging", "privacy", 1, "An archive your employer can export and search. Treat every message as a document."),
  b("Discord", "Messaging", "privacy", 1, "No E2EE, broad retention, and a platform built for reach rather than confidentiality."),

  // Storage, notes, files
  b("Proton Drive", "Storage", "privacy", 3, "End-to-end encrypted files with expiring share links. Linux support is thinner than the rest."),
  b("Filen", "Storage", "privacy", 3, "Cheap zero-knowledge storage on German servers. Smaller company: keep a local copy of anything irreplaceable."),
  b("Cryptomator", "Storage", "privacy", 3, "An encrypted vault inside a cloud you already use, so the provider stores ciphertext only."),
  b("VeraCrypt", "Encryption", "privacy", 4, "Container and full-disk encryption with hidden volumes. Losing the passphrase loses the data, by design."),
  b("gocryptfs", "Encryption", "privacy", 4, "File-level encrypted overlay for Linux with a small, auditable codebase."),
  b("Standard Notes", "Notes", "privacy", 3, "End-to-end encrypted notes with a long-term data format and self-hosting. Paid tier gates the useful extras."),
  b("Notesnook", "Notes", "privacy", 3, "Evernote-shaped app with real encryption and importers. Newer, so export regularly."),
  b("Obsidian with self-hosted sync", "Notes", "privacy", 3, "Plain Markdown you own, synced through your own server. The privacy is your filesystem, not the app."),
  b("Nextcloud (self-hosted)", "Storage", "privacy", 4, "Files, calendars and contacts on your own hardware. You inherit every patch and backup."),
  b("Ente Photos", "Storage", "privacy", 3, "End-to-end encrypted photo backup with client-side face grouping. Younger than the incumbents."),
  b("iCloud with ADP", "Storage", "privacy", 3, "End-to-end encrypted backups once Advanced Data Protection is on. Off by default in some regions."),
  b("Google Drive", "Storage", "privacy", 1, "Convenient, shared by default, and scanned. Not a place for documents about other people."),
  b("Dropbox", "Storage", "privacy", 1, "Syncs happily onto four devices and a share link. Encrypt before it leaves the machine."),

  // Device hardening
  b("LUKS full-disk encryption", "Devices", "both", 3, "Protects a powered-off device from physical access. Does nothing against malware on an unlocked machine."),
  b("FileVault", "Devices", "both", 3, "Full-disk encryption on macOS, on by default in recent versions. Recovery keys are the operational risk."),
  b("BitLocker", "Devices", "both", 2, "Windows disk encryption with a recovery key you must store offline. Cloud escrow is a legal-process path."),
  b("BIOS password + locked boot order", "Devices", "security", 3, "Stops the live-USB attack on a stolen laptop. Cheap, effective, almost never enabled."),
  b("TPM 2.0 / Secure Enclave", "Devices", "both", 3, "Hardware key storage and measured boot. A determined attacker attacks the bus, not the math."),
  b("Verified boot", "Devices", "security", 3, "Detects a tampered system partition at start. Useless if the user dismisses the warning."),
  b("Hardware kill switches", "Devices", "both", 4, "Physical disconnection of microphone, camera and radios. The only control that cannot be overridden by software."),
  b("Privacy screen filter", "Physical", "both", 2, "Defeats shoulder surfing and the conference-room camera. Nothing against a compromised device."),
  b("Faraday bag", "Physical", "both", 4, "Stops a powered-on phone from reporting its location during transport. Power the device off as well."),

  // Home network
  b("OpenWrt", "Router", "both", 3, "Open router firmware you can audit and keep patched after the vendor abandons it."),
  b("OPNsense / pfSense", "Firewall", "both", 3, "Default-deny inbound with real logging and VLANs. More control than any consumer router offers."),
  b("VLAN segmentation", "Home network", "both", 2, "IoT on its own network so a compromised bulb cannot see the laptop. Twenty minutes of work."),
  b("Guest network isolation", "Home network", "both", 2, "Client isolation for visitors and smart devices without buying new hardware."),
  b("ISP-supplied router", "Router", "security", 1, "Usually unpatched, often remotely administered by the ISP, and rarely auditable."),
  b("MAC address randomisation", "Network", "privacy", 2, "Stops a Wi-Fi network from tracking your device across visits. Turned on by default on modern phones."),

  // Backups
  b("restic", "Backup", "both", 4, "Encrypted, deduplicated backups to any storage, with integrity checks. Restores are scriptable and fast."),
  b("BorgBackup", "Backup", "both", 4, "Encrypted deduplicating archives with append-only repositories that resist ransomware deletion."),
  b("Kopia", "Backup", "both", 3, "Encrypted snapshots with a policy engine and a GUI. Newer than Borg, good enough for a household."),
  b("Time Machine", "Backup", "both", 2, "Reliable and easy, and unencrypted unless you turn encryption on. A local disk is one fire away from gone."),
  b("Encrypted USB (LUKS / VeraCrypt)", "Backup", "both", 4, "A copy you can carry and hand over without disclosing contents. Verify it boots or mounts before you need it."),
  b("Air-gapped copy", "Backup", "both", 5, "A copy that has never touched a network. The only backup class no remote adversary can reach."),

  // Physical and NFC
  b("Proxmark3", "NFC tooling", "security", 2, "Reads, emulates and audits tags. Yours to test your own badge with, and someone else's to clone a UID-only badge."),
  b("Flipper Zero", "NFC tooling", "security", 2, "A pocket multi-tool for sub-GHz, NFC and iButton. Convenient for auditing your own hardware."),
  b("RFID-blocking wallet", "NFC", "security", 1, "Stops a reader close enough to power the card. Tokenisation and screen lock do more work."),
  b("Tokenised contactless card", "Payments", "both", 2, "The card number is not transmitted; a per-device token is. Contactless is not the weak point people fear."),
  b("MIFARE DESFire EV2/EV3 badge", "NFC", "both", 3, "Challenge-response credential with mutual authentication. A UID-only badge is a password written on your coat."),
  b("Webcam cover", "Physical", "security", 1, "Cheap certainty for a camera you cannot audit. Does nothing about the microphone."),
  b("Cross-cut shredder", "Physical", "security", 1, "Destroys paper before it becomes someone's social-engineering material."),

  // Money and identity
  b("Credit freeze (Equifax, Experian, TransUnion)", "Identity", "security", 3, "Free, reversible, and it blocks most new-account fraud in your name. The highest-value five minutes here."),
  b("IRS Identity Protection PIN", "Identity", "security", 3, "Stops refund fraud on a US tax return. Renew it every year."),
  b("Carrier port-out freeze", "Identity", "security", 3, "Closes the SIM-swap path that defeats SMS two-factor. Ask for it by name and get it in writing."),
  b("Privacy.com virtual cards", "Payments", "privacy", 2, "Per-merchant cards with a spend cap you can burn. US only, and it is a card issuer that sees your purchases."),
  b("Apple Card virtual numbers", "Payments", "privacy", 2, "A fresh number per merchant inside Wallet. Region-locked, and Apple sees the transactions."),
  b("Cash", "Payments", "both", 4, "The most private instrument ever invented, for the small set of purchases that matter."),
  b("Monero", "Payments", "both", 4, "Ring signatures and stealth addresses by default. The practical choice when a card would name you."),
  b("Bitcoin", "Payments", "privacy", 2, "A public ledger forever. Pseudonymous until one address touches an exchange with your identity."),
  b("DeleteMe / EasyOptOuts", "Data brokers", "privacy", 2, "Scheduled removals across hundreds of brokers. Re-listing is normal, so treat it as maintenance."),
  b('Google "results about you"', "Data brokers", "privacy", 1, "Removes the search surface while the underlying record stays. Both matter, in that order."),
  b("Have I Been Pwned", "Breach check", "security", 2, "Tells you which breaches hold your address, and notifies you when a new one does."),

  // Isolation
  b("VM for untrusted files", "Isolation", "security", 3, "Firmware dumps and unknown documents open in a disposable guest, not on the machine with your keys."),
  b("Firejail", "Isolation", "both", 3, "Linux sandbox profiles per application. Useful when a desktop app does not sandbox itself."),
  b("Flatpak sandboxing", "Isolation", "both", 2, "Per-app filesystem and device permissions, auditable with Flatseal. Uneven between apps."),
  b("Bubblewrap", "Isolation", "both", 2, "The unprivileged sandbox underneath Flatpak. A building block, not a product."),
  b("Data-only eSIM", "Network", "privacy", 3, "Decouples the phone from your identity at the carrier level. Costs coverage and a second number to manage."),

  // Monitoring and defence
  b("Wireshark", "Monitoring", "both", 2, "Shows what your network is actually saying, which is the first step in believing it."),
  b("Little Snitch / LuLu", "Monitoring", "both", 2, "Per-connection egress prompts on macOS. Catches the app that phones home after an update."),
  b("OpenSnitch", "Monitoring", "both", 3, "Interactive egress control on Linux, with rules you write and logs you keep."),
  b("AIDE / Tripwire", "Monitoring", "both", 3, "File-integrity monitoring that tells you something changed rather than that something is wrong."),
  b("Microsoft Defender", "Endpoint", "security", 2, "Good default malware coverage on Windows, with attack-surface reduction rules worth enabling."),
  b("ClamAV", "Endpoint", "security", 1, "Signature scanning with modest detection rates. Better than nothing on a mail gateway, not an EDR."),
  b("fail2ban", "Endpoint", "security", 2, "Bans brute-force sources at the host. Stops the automated tier, not a targeted one."),
  b("Wazuh / commercial EDR", "Endpoint", "security", 3, "Behavioural detection and central logging. Worth it when you have machines that matter."),
  b("YubiHSM / cloud KMS", "Keys", "both", 4, "Keys that never leave hardware, with audit logs on every use. The difference between a secret and a policy."),

  // AI
  b("Ollama", "AI runtime", "privacy", 4, "Local model runner: prompts and files never leave the machine. Quality trails the frontier."),
  b("LM Studio", "AI runtime", "privacy", 4, "Desktop GUI for local models with a local server. Same offline guarantee, none of the command line."),
  b("llama.cpp", "AI runtime", "privacy", 4, "The engine under most local tools. Auditable, tiny, no network calls in the core."),
  b("whisper.cpp / MacWhisper", "AI transcription", "privacy", 4, "Local speech-to-text, so interviews and medical calls never upload."),
  b("DuckDuckGo AI Chat", "AI chat", "privacy", 2, "Anonymous proxy to several models, no account, no training. DuckDuckGo still relays the prompt."),
  b("Brave Leo", "AI chat", "privacy", 3, "Page-aware assistant that discards conversations by default and can run local models."),
  b("Proton Lumo", "AI chat", "privacy", 3, "Zero-access encrypted chats, open-source clients, Swiss jurisdiction. Smaller models."),
  b("Apple Private Cloud Compute", "AI cloud", "privacy", 3, "Stateless nodes with a published, inspectable image. You cannot verify your own request."),
  b("Azure OpenAI (abuse monitoring off)", "AI cloud", "privacy", 3, "Models inside your tenant with no training and optional zero retention. Enterprise paperwork included."),
  b("AWS Bedrock", "AI cloud", "privacy", 3, "Models behind your account with PrivateLink and KMS. IAM mistakes are still your mistakes."),
  b("Anthropic API", "AI cloud", "privacy", 3, "No training on API traffic by default, short safety retention. Consumer defaults differ."),
  b("ChatGPT", "AI chat", "privacy", 1, "Stored and used for training unless you opt out, with memory tied to your account."),
  b("Gemini", "AI chat", "privacy", 1, "Activity on by default, human review of some conversations, joined to a Google identity."),
  b("Microsoft Copilot", "AI chat", "privacy", 1, "Consumer defaults are not the enterprise ones. Assume retention and review."),
  b("Perplexity", "AI chat", "privacy", 1, "Queries and threads stored, routed to third-party models you do not choose."),
  b("Microsoft Recall", "AI on-device", "privacy", 1, "A searchable, encrypted record of everything on screen. Local, and still the largest new attack surface on the machine."),
];