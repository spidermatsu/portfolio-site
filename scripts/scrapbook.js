const scrapbook = [
  "./scrapbook/0491baab38664568d15fdee9a085ca78.jpg",
  "./scrapbook/08271fe7c7f972d825fce0f4dc311dfd.jpg",
  "./scrapbook/09d9385676b036e6f71c4968198f2dc1.jpg",
  "./scrapbook/0d8cd56f7e3ffeb36b085109ff2f1ede.jpg",
  "./scrapbook/1f8d630a489f2f32e7a3ce1b7c77c116.jpg",
  "./scrapbook/289343a6ea14128546aa42bfe98bb742.jpg",
  "./scrapbook/2b748aa526db352ca80fc91cb8f5b8d1.jpg",
  "./scrapbook/44deb5cfa9bba3e18bdaee6ffbce6659.png",
  "./scrapbook/47b5a8ddcc2a921f4688e59f79cfa8e7.jpg",
  "./scrapbook/495abc8a1e9aaa401d5edd1aea9edcaa.jpg",
  "./scrapbook/504e7bacb590812b2fb0d6d2f27e89bc.jpg",
  "./scrapbook/53cbcd352e396b99ab09e433c4cbe32d.jpg",
  "./scrapbook/5faa9081eb5778d8916aa81c13c3a2ff.jpg",
  "./scrapbook/730c137378235a98c125f34edfe564bd.jpg",
  "./scrapbook/74daa3d4b37451b0a57a94c9a6877e84.jpg",
  "./scrapbook/7a0ea94abe3bc45b9ff6a84991c865f7.jpg",
  "./scrapbook/8b0b5a4c52b58b27c63cf9b2616ed65d.jpg",
  "./scrapbook/8e5bed854bc5cd5bc24a0e20ceaa1636.jpg",
  "./scrapbook/902a3f6cba82c76d6e76d1dd896ba39c.jpg",
  "./scrapbook/92c724c5503b079f909fdbecb8da22a4.jpg",
  "./scrapbook/9922689f1a86e35b121b46b4d87a30f3.jpg",
  "./scrapbook/9c8f40b7c9284d10481e5a2e3498845d.jpg",
  "./scrapbook/9d6d382483e005e949c86c3a8cf39664.jpg",
  "./scrapbook/9d9012135ee4a4afed44adae0c6529d7.jpg",
  "./scrapbook/a085652b7d1494cfb097bcfac1c02ccb.jpg",
  "./scrapbook/aee708917d6417cf6016a8bd20da39b0.jpg",
  "./scrapbook/b8205f4529cf7c3312db4ee3442d5d26.jpg",
  "./scrapbook/ba78f42019e7739779358419ef97a7d0.jpg",
  "./scrapbook/cc4ae5d414ddd8da4ca6dd793ad44f64.jpg",
  "./scrapbook/d1a63d382f7698ecd8d77b7f4df467be.jpg",
  "./scrapbook/d1da78ae9fdd0d2b1270dd77180334e0.jpg",
  "./scrapbook/d560792d5f59cf6a1543f6b109b07fd1.jpg",
  "./scrapbook/d7a6c75c998a7d3a81d2335b424228f2.jpg",
  "./scrapbook/d8de0f805f7e01c8d8a90fd67e3c7b1b.jpg",
  "./scrapbook/db3ede2740f9f6338d195b254eba7632_002.jpg",
  "./scrapbook/dcdcfc1a93b0af7b459edc52d896d3b6.jpg",
  "./scrapbook/fef30532476fd9b334cd0ac320b76078.jpg"
];


const vw = window.innerWidth;
const vh = window.innerHeight;


// const pileX = 50; // left offset
// const pileY = 50; // top offset
// const pileWidth = 600;
// const pileHeight = 400;

scrapbook.forEach(src => {
    const div = document.createElement("div");
    div.classList.add("scrapbook-item");
    div.style.position = "absolute"; // must set position for dragging
    const x = Math.random() * (vw - 150); // 150 = image width
    const y = Math.random() * (vh - 150); // 150 = image height
    div.style.left = x + "px";
    div.style.top = y + "px";

    const img = document.createElement("img");
    img.src = src;
    img.style.height = "200px";
    img.style.width = "auto";
    div.appendChild(img);

    document.body.appendChild(div);
});

const items = document.getElementsByClassName("scrapbook-item");
for (let i = 0; i < items.length; i++) {
    dragElement(items[i]);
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