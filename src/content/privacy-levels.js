// The ladder every recommendation on this page is scored against. A level is
// the highest adversary tier a control still holds at on its own — not a score
// of quality, and not a promise that the tier above is impossible.
export const THREAT_LEVELS = [
  {
    level: 1,
    code: "L1",
    name: "Dragnet",
    adversary: "Ad networks, data brokers, scrapers, botnets.",
    budget: "Fractions of a cent per person. Nobody is looking at you individually; you are a row.",
    holds: "Tracker and ad blocking, encrypted DNS, alias email, a password manager, updates, browser defaults.",
    breaks: "Anything you published under your name, and any account you created with your real address.",
    tone: "mint",
  },
  {
    level: 2,
    code: "L2",
    name: "Institutional",
    adversary: "Your employer, ISP, school, landlord, a platform's trust-and-safety team, an ex with your password.",
    budget: "Admin access to a system you use, a legal request, or a login you shared once.",
    holds: "End-to-end encryption where you hold the key, compartmentalised identities, zero-access storage, a VPN against the network, revoking OAuth grants.",
    breaks: "Metadata: who talked to whom, when, from where. And anything stored in plaintext on a server they control.",
    tone: "azure",
  },
  {
    level: 3,
    code: "L3",
    name: "Targeted criminal",
    adversary: "Stalker, doxxer, SIM swapper, ransomware crew, fraud ring, credential-stuffing operation.",
    budget: "Weeks of attention, bought breach data, phishing kits, a few hundred dollars.",
    holds: "Hardware keys, a carrier port freeze, a hardened phone, no SMS recovery, encrypted disks, a segmented network, backups that actually restore.",
    breaks: "A convincing phishing page you clicked, a device left unlocked, a SIM you never locked.",
    tone: "amber",
  },
  {
    level: 4,
    code: "L4",
    name: "Legal compulsion",
    adversary: "Law enforcement with a warrant or subpoena, litigation discovery, a border search, a regulator.",
    budget: "The power to compel your provider and, in many jurisdictions, you.",
    holds: "Data you never held, encryption where you hold the key, a jurisdiction that resists, retention you disabled, travel mode, Tails for a session that leaves no trace.",
    breaks: "An unlocked device at a border, a provider holding the plaintext, an account recovery path you cannot refuse.",
    tone: "violet",
  },
  {
    level: 5,
    code: "L5",
    name: "Funded state",
    adversary: "A national agency with spyware, supply-chain reach, network injection, and people who do this full time.",
    budget: "Millions, years, and access below the operating system.",
    holds: "Qubes or Whonix with Tails, a pseudonymous identity with no shared attributes, hardware you can inspect, an air-gapped machine, a routine reviewed by someone else.",
    breaks: "Almost everything consumer-grade. Assume the device is compromised and design around what it can reach.",
    tone: "ember",
  },
];

export const LEVEL_NOTE =
  "Two rules keep the numbers honest. A control holds at its level only while it is configured correctly — a hardware key you never registered protects nothing. And a level is where a control stops being the thing that saves you, not where it stops helping: a password manager still earns its place at L5, it just cannot be your answer there.";

export function levelOf(n) {
  return THREAT_LEVELS.find((l) => l.level === n) || THREAT_LEVELS[0];
}

export const TONE_TEXT = {
  mint: "text-mint",
  azure: "text-azure",
  amber: "text-amber",
  violet: "text-violet",
  ember: "text-ember",
};

export const TONE_BORDER = {
  mint: "border-mint/30 bg-mint/[0.05]",
  azure: "border-azure/30 bg-azure/[0.05]",
  amber: "border-amber/30 bg-amber/[0.05]",
  violet: "border-violet/30 bg-violet/[0.05]",
  ember: "border-ember/30 bg-ember/[0.05]",
};