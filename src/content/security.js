// The security half of privacy: what to actually do to a computer, an account,
// a phone and a badge. The brand list it used to carry now lives in
// privacy-brands.js, where every row also states the threat level it holds at.
export const SECURITY_SOURCES = [
  "sp800-63b",
  "sp800-40",
  "fido2",
  "nfc-forum",
  "owasp-asvs",
  "owasp-top10",
  "cisa-kbas",
  "nist-csf",
  "fips140-3",
  "iso15408",
  "pop-os",
  "nist-privacy-fw",
];

export const SECURITY_GROUPS = [
  {
    id: "accounts",
    title: "Accounts, and the order to fix them",
    lede: "Passwords are the slow half. The fast half is the recovery path, because that is what an attacker uses when the password is already good.",
    steps: [
      { title: "Turn on a hardware second factor on the accounts that can lose you money or identity", body: "Email first, then the password manager, then banking. A FIDO2 key or a platform passkey is phishing-resistant; a code in an app is not, and SMS is worse.", check: "Two keys registered, one kept off-site." },
      { title: "Remove SMS as a fallback where you can", body: "A SIM swap defeats SMS even when a strong factor is enrolled, because the recovery path is the weakest link. If the provider insists, ask for a carrier PIN and port-out lock.", check: "The provider no longer offers SMS recovery." },
      { title: "Change the recovery email to one you do not publish", body: "Recovery addresses are the quiet attack surface: an old address you no longer monitor is an account takeover waiting for a password reset.", check: "Every recovery address is one you control and read." },
      { title: "Put a unique password on every account, then check the breach lists", body: "The manager generates it; you never learn it. Then check the address against a breach index and rotate anything that appears.", check: "No reused password, no unrotated breach." },
      { title: "Audit OAuth grants and connected apps quarterly", body: "A granted app keeps access after you stop using it. Revoke anything you cannot justify in one sentence.", check: "A dated list of remaining grants." },
    ],
  },
  {
    id: "computers",
    title: "Securing a computer you actually use",
    lede: "Six controls, in order of return on effort. None of them are exotic and all of them are checkable.",
    steps: [
      { title: "Full-disk encryption before anything else", body: "LUKS on Linux, FileVault on macOS, BitLocker with the recovery key stored offline on Windows. Encrypt at install; retrofitting a working machine is a bad afternoon.", check: "The disk is encrypted and the recovery key is not on the disk." },
      { title: "Automatic updates, including firmware", body: "An unpatched browser is the most common initial access. Enable unattended upgrades and check the vendor's firmware tooling once a quarter.", check: "Updates apply without you clicking anything." },
      { title: "A standard user account for daily work", body: "Administrator rights only when installing. This one change removes most silent-install malware.", check: "The daily account is not in the admin group." },
      { title: "Disk encryption plus a BIOS password and a locked boot order", body: "Physical access defeats software controls. A boot password and a disabled USB boot turn a five-minute attack into a disassembly.", check: "Booting from USB is disabled or password-protected." },
      { title: "Separate machines or VMs for hostile files", body: "Firmware dumps and unknown documents go in a VM or a spare laptop, never on the machine that holds your keys.", check: "A VM exists for untrusted analysis." },
      { title: "Backups that are offline and tested", body: "One copy off the machine, one off-site, and a restore you have actually performed. Ransomware does not care about your good intentions.", check: "A restore has been tested this quarter." },
    ],
  },
  {
    id: "nfc",
    title: "NFC, badges and the tap surface",
    lede: "Contactless is a small radio link with a short range, and most of the fear around it is misplaced. The real risks are the badge that only carries a serial number, and the reader that asks for more than you expect.",
    steps: [
      { title: "Understand what your card actually sends", body: "A bank card sends a per-device token for the transaction; the PAN is not broadcast. A building badge usually sends a fixed UID and nothing else, which means it is copyable by anyone with a reader.", check: "You know whether your badge is UID-only or challenge-response." },
      { title: "Test your own badge with your own reader", body: "A Proxmark3 or Flipper Zero reading your own badge tells you in a minute whether it is a bare UID. Do this on hardware you own and are authorised to test.", check: "A read of your own badge, with the technology identified." },
      { title: "Ask for a challenge-response credential where the badge is UID-only", body: "MIFARE DESFire EV2/EV3 or a SEOS-style credential with mutual authentication. A UID-only badge is a password written on your coat.", check: "The access system uses a cryptographic credential." },
      { title: "Keep the phone's NFC on, but lock the screen", body: "A locked phone will not authorise a payment. NFC off is not a security control; screen lock and payment authentication are.", check: "Screen lock is on and payments require authentication." },
      { title: "Treat an unknown tag as hostile", body: "Tag reading is not the risk; what the tag makes your phone do is. Decline unknown URLs, disable background tag reading where the OS allows it.", check: "Background tag scanning is off or notifications only." },
      { title: "Use a shielded sleeve only where it earns its place", body: "A shielded wallet stops a reader that is close enough to power the card, which is a narrow threat. Tokenisation and screen lock do more work; the sleeve is defence in depth.", check: "You can state what the sleeve does and does not stop." },
    ],
  },
  {
    id: "hardware-auth",
    title: "Hardware authentication, chosen properly",
    lede: "A hardware key is the only second factor that resists phishing, because it checks the origin before it signs anything. Two keys, registered everywhere, is the whole setup.",
    steps: [
      { title: "Buy two keys from the same vendor, or two vendors", body: "One on your person, one off-site. A single key is a single point of failure and a lockout you cannot recover from without support.", check: "Two keys registered on the primary account." },
      { title: "Register both everywhere before you rely on either", body: "Email, password manager, code hosting, bank. Registering the backup key later is the step everyone skips until the day the primary dies.", check: "Both keys work on each account." },
      { title: "Prefer passkeys where the platform supports them, keys where it does not", body: "A synced passkey is convenient and phishing-resistant; a hardware key is portable and survives a lost device. Use both, in that order.", check: "At least one account uses a passkey." },
      { title: "Keep the PIN strong and the key out of the same bag as the laptop", body: "The PIN is the only thing between a found key and your accounts. Separation is the only thing between a stolen bag and both.", check: "PIN set, key stored separately." },
      { title: "Write the recovery plan down before you need it", body: "Recovery codes printed and stored offline, plus a statement of what happens if both keys are lost. A plan you have not written is not a plan.", check: "Codes printed, stored offline, and located in one sentence." },
    ],
  },
  {
    id: "network",
    title: "Network and travel hygiene",
    lede: "The network you join is hostile until proven otherwise, and the hotel, the conference and the airport are the same problem at different prices.",
    steps: [
      { title: "Assume every public network is monitored", body: "TLS protects the content, not the metadata. A VPN or a cellular hotspot moves the trust, it does not remove it.", check: "A VPN or hotspot is the default on untrusted networks." },
      { title: "Turn off auto-join for open networks", body: "A device that joins anything named like a familiar SSID is a device that will join an attacker's access point.", check: "Auto-join is disabled for open networks." },
      { title: "Keep the firewall on, even at home", body: "Inbound services you forgot about are the ones that get found. A default-deny inbound policy costs nothing.", check: "Firewall enabled with no inbound rules you cannot explain." },
      { title: "Filter DNS at the network level", body: "A filtering resolver blocks tracker and malware domains for every device, including the ones you cannot configure.", check: "A filtering resolver is set on the router." },
      { title: "Separate the IoT network from the one your laptop is on", body: "Cheap devices get compromised. Segmentation means the compromise is a nuisance rather than a pivot.", check: "Two SSIDs, one for untrusted devices." },
    ],
  },
];