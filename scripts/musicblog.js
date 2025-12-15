const musicBlogUrl = "https://opensheet.elk.sh/1Px3t_laKHZ--ShcRvTfwSF_0v4Q8vpF3hEOyYnFWD7I/1";
const musicGrid = document.getElementById("music-sheet-grid");
const filterContainer = document.getElementById("filter-container"); // div for filter buttons

// fetch api data
const getData = async (url) => {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Error getting data from ${url}: ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.error(err);
  }
};

// build one music card
function createMusicCard(entry) {
  const wrapper = document.createElement("div");
  wrapper.className = "music-entry";

  // title + date
  const titleDate = document.createElement("div");
  titleDate.className = "title-date";
  titleDate.innerHTML = `
    <div class="title"><h4>${entry["Title"] || "Untitled"}</h4></div>
    <span>${entry["Date"] || ""}</span>
  `;

  // optional image
  let imgHTML = "";
  if (entry["Picture"]) {
    imgHTML = `<img src="${entry["Picture"]}" alt="${entry["Title"]}" class="album-art">`;
  }

  // optional audio
  let audioHTML = "";
  if (entry["Catbox link"] && entry["Catbox link"].includes(".mp3")) {
    audioHTML = `<audio controls src="${entry["Catbox link"]}"></audio>`;
  } else if (entry["Catbox link"]) {
    audioHTML = `<a href="${entry["Catbox link"]}" target="_blank">Listen / Download</a>`;
  }

  // build card inner HTML
  wrapper.innerHTML = `
    ${titleDate.outerHTML}
    ${imgHTML}
    ${audioHTML}
    <p>${entry["Description"] || ""}</p>
    <p class="tag">${entry["Type"] || ""}</p>
  `;

  return wrapper;
}

// filtering logic
function filterByTag(tag) {
  document.querySelectorAll(".music-entry").forEach(card => {
    const cardTag = card.querySelector(".tag")?.innerText.trim();
    card.style.display = (tag === "all" || cardTag === tag) ? "block" : "none";
  });
}

// render everything
const start = async (url) => {
  const json = await getData(url);

  if (!json) return;

  // get all unique tags
  const tags = [...new Set(json.map(entry => entry["Type"]).filter(Boolean))];

  // add "All" button first
  filterContainer.innerHTML = `<button onclick="filterByTag('all')">All</button>`;

  // add buttons for each unique tag
  tags.forEach(tag => {
    const btn = document.createElement("button");
    btn.innerText = tag;
    btn.onclick = () => filterByTag(tag);
    filterContainer.appendChild(btn);
  });

  // render all music cards
  json.forEach(entry => {
    const card = createMusicCard(entry);
    musicGrid.appendChild(card);
  });
};

start(musicBlogUrl);
