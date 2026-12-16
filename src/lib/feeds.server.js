// The live wire. Pulls the public feeds the community page recommends and
// returns the newest items, newest first. Parsed with regex rather than an XML
// dependency because the shapes here are two: RSS <item> and Atom <entry>.
// Cached briefly, since a feed does not change between two page loads.

const FEEDS = [
  { name: "Hackaday", url: "https://hackaday.com/feed/" },
  { name: "Schneier on Security", url: "https://www.schneier.com/feed/atom/" },
  { name: "Google Project Zero", url: "https://googleprojectzero.blogspot.com/feeds/posts/default?alt=rss" },
  { name: "Trail of Bits", url: "https://blog.trailofbits.com/feed/" },
];

const CACHE_MS = 10 * 60 * 1000;
let cache = { at: 0, items: [] };

export const FEED_SOURCES = FEEDS.map((f) => ({ name: f.name, url: f.url }));

function clean(text) {
  return String(text)
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function tag(block, name) {
  const m = new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i").exec(block);
  return m ? clean(m[1]) : "";
}

function linkOf(block) {
  const plain = tag(block, "link");
  if (plain) return plain;
  const href = /<link[^>]*href="([^"]+)"/i.exec(block);
  return href ? href[1] : "";
}

// A feed is third-party text: only a real http(s) link is ever handed to the
// page, so a compromised source cannot smuggle a javascript: or data: href.
function safeUrl(url) {
  const value = String(url || "").trim();
  if (!value) return "";
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    return parsed.href;
  } catch {
    return "";
  }
}

function parse(xml, source) {
  const blocks = [...xml.matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi)].map((m) => m[0]);
  return blocks.slice(0, 6).flatMap((block) => {
    const title = tag(block, "title");
    const url = safeUrl(linkOf(block));
    if (!title || !url) return [];
    const raw = tag(block, "pubDate") || tag(block, "updated") || tag(block, "published");
    const when = raw ? new Date(raw) : null;
    return [
      {
        title,
        url,
        source,
        date: when && !Number.isNaN(when.getTime()) ? when.toISOString() : null,
      },
    ];
  });
}

/** The newest items across every source, or an empty list if none answered. */
export async function fetchFeedItems() {
  if (cache.items.length && Date.now() - cache.at < CACHE_MS) return cache.items;

  const batches = await Promise.all(
    FEEDS.map(async (feed) => {
      try {
        const res = await fetch(feed.url, {
          headers: { "user-agent": "Foundry academy feed reader" },
        });
        if (!res.ok) return [];
        return parse(await res.text(), feed.name);
      } catch {
        return [];
      }
    })
  );

  const items = batches
    .flat()
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
    .slice(0, 24);

  if (items.length) cache = { at: Date.now(), items };
  return items;
}