// Renders the scrapbook from scrapbook-data.json, which is regenerated
// straight from Pinterest by scripts/fetch-pins.mjs (see
// .github/workflows/update-scrapbook.yml for the schedule). Nothing in
// this file should ever need hardcoding again — if the board changes,
// the JSON changes, and this just draws whatever's in it.

const vw = window.innerWidth;
const vh = window.innerHeight;

async function loadScrapbook() {
  let data;
  try {
    const res = await fetch("./scrapbook-data.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    data = await res.json();
  } catch (err) {
    console.error("Couldn't load scrapbook-data.json:", err);
    document.body.insertAdjacentHTML(
      "beforeend",
      "<p style='padding:2rem'>scrapbook's a bit empty right now — check back soon.</p>"
    );
    return;
  }

  (data.pins || []).forEach((pin) => {
    const div = document.createElement("div");
    div.classList.add("scrapbook-item");
    div.style.position = "absolute"; // must set position for dragging
    const x = Math.random() * (vw - 150); // 150 = image width
    const y = Math.random() * (vh - 150); // 150 = image height
    div.style.left = x + "px";
    div.style.top = y + "px";

    const img = document.createElement("img");
    img.src = pin.src;
    img.alt = pin.alt || "";
    img.loading = "lazy";
    img.style.height = "200px";
    img.style.width = "auto";
    div.appendChild(img);

    document.body.appendChild(div);
  });

  const items = document.getElementsByClassName("scrapbook-item");
  for (let i = 0; i < items.length; i++) {
    dragElement(items[i]);
  }
}

function dragElement(elmnt) {
  let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
  elmnt.onmousedown = dragMouseDown;

  function dragMouseDown(e) {
    e.preventDefault();
    pos3 = e.clientX;
    pos4 = e.clientY;
    document.onmouseup = closeDragElement;
    document.onmousemove = elementDrag;
  }

  function elementDrag(e) {
    e.preventDefault();
    pos1 = pos3 - e.clientX;
    pos2 = pos4 - e.clientY;
    pos3 = e.clientX;
    pos4 = e.clientY;
    elmnt.style.top = (elmnt.offsetTop - pos2) + "px";
    elmnt.style.left = (elmnt.offsetLeft - pos1) + "px";
    elmnt.style.zIndex = 100;
  }

  function closeDragElement() {
    document.onmouseup = null;
    document.onmousemove = null;
    elmnt.style.zIndex = "10"; // reset z-index
  }
}

loadScrapbook();
