// Pulls the current pins off a Pinterest board and writes them to scrapbook-data.json.
// Run manually with the env vars below set, or via the
// .github/workflows/update-scrapbook.yml scheduled job.
//
// Required env vars:
//   PINTEREST_CLIENT_ID
//   PINTEREST_CLIENT_SECRET
//   PINTEREST_REFRESH_TOKEN
//   PINTEREST_BOARD_ID
//
// Requires Node 18+ (built-in fetch). No npm dependencies.
//
// ⚠️ PINTEREST_REFRESH_TOKEN EXPIRES AFTER 1 YEAR. When that happens this
// job starts failing on the "Refreshing Pinterest access token..." step.
// Fix: redo the one-time OAuth authorization (see the walkthrough in the
// project chat / README) to mint a new refresh token, then update the
// PINTEREST_REFRESH_TOKEN repo secret. Access tokens themselves only last
// 30 days, which is why this script refreshes one on every run.

import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const {
  PINTEREST_CLIENT_ID,
  PINTEREST_CLIENT_SECRET,
  PINTEREST_REFRESH_TOKEN,
  PINTEREST_BOARD_ID,
} = process.env;

for (const [name, value] of Object.entries({
  PINTEREST_CLIENT_ID,
  PINTEREST_CLIENT_SECRET,
  PINTEREST_REFRESH_TOKEN,
  PINTEREST_BOARD_ID,
})) {
  if (!value) {
    console.error(`Missing required env var: ${name}`);
    process.exit(1);
  }
}

const API_BASE = "https://api.pinterest.com/v5";
const DEBUG = process.argv.includes("--debug");

async function getAccessToken() {
  const basic = Buffer.from(
    `${PINTEREST_CLIENT_ID}:${PINTEREST_CLIENT_SECRET}`
  ).toString("base64");

  const res = await fetch(`${API_BASE}/oauth/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: PINTEREST_REFRESH_TOKEN,
    }),
  });

  if (!res.ok) {
    throw new Error(
      `Token refresh failed: ${res.status} ${res.statusText}\n${await res.text()}`
    );
  }

  const data = await res.json();
  return data.access_token;
}

// Pinterest nests each size under media.images["600x"].url etc. Grab the
// largest available size without hardcoding one exact key, since which
// sizes are present can vary per pin.
function bestImageUrl(pin) {
  const images = pin?.media?.images;
  if (!images) return null;

  const bySize = Object.entries(images)
    .filter(([, v]) => v?.url && v?.width)
    .sort((a, b) => b[1].width - a[1].width);

  return bySize[0]?.[1]?.url ?? null;
}

async function fetchAllPins(accessToken) {
  const pins = [];
  let bookmark;

  do {
    const url = new URL(`${API_BASE}/boards/${PINTEREST_BOARD_ID}/pins`);
    url.searchParams.set("page_size", "100");
    if (bookmark) url.searchParams.set("bookmark", bookmark);

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) {
      throw new Error(
        `Pin listing failed: ${res.status} ${res.statusText}\n${await res.text()}`
      );
    }

    const data = await res.json();

    if (DEBUG && pins.length === 0) {
      console.error("--- sample raw pin (first page, first item) ---");
      console.error(JSON.stringify(data.items?.[0], null, 2));
      console.error("--- end sample ---");
    }

    for (const pin of data.items ?? []) {
      const src = bestImageUrl(pin);
      if (!src) continue; // skip video pins / anything without an image
      pins.push({
        id: pin.id,
        src,
        alt: pin.alt_text || pin.title || pin.description || "",
        link: pin.link || `https://www.pinterest.com/pin/${pin.id}/`,
      });
    }

    bookmark = data.bookmark || null;
  } while (bookmark);

  return pins;
}

async function main() {
  console.log("Refreshing Pinterest access token...");
  const accessToken = await getAccessToken();

  console.log(`Fetching pins from board ${PINTEREST_BOARD_ID}...`);
  const pins = await fetchAllPins(accessToken);
  console.log(`Got ${pins.length} pins.`);

  const outPath = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
    "scrapbook-data.json"
  );

  await writeFile(
    outPath,
    JSON.stringify(
      { updated_at: new Date().toISOString(), pins },
      null,
      2
    )
  );

  console.log(`Wrote ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
