

//loads the link selected from the navbar to the iframe
function loadPage(url) {
  document.getElementById('myIframe').src = url;
}

const Box = document.getElementById('ballet-box');
Box.addEventListener('click', () => {
  window.open('https://www.youtube.com/watch?v=0GsajWIF3ws', '_blank');
});

//get blog posts
const url = "https://opensheet.elk.sh/1q6ZJfbyAoBIcXr_cJSYFtcwELr9hsPun-INppvB7eyU/1"
const sheet = document.getElementById("sheet-grid")

// fetch api data
const getData = async (url) => {
    try {
        const res = await fetch(url);
        if (!res.ok) {
            throw new Error(`Error getting data from ${url}: ${res.status}`);
        } else {
            return await res.json();
        }
    } catch (err) {
        console.error(err);
    }
}

// have to use a function here or async doesnt work correctly
const start = async (url) => {
    let json = await getData(url);

    for (let x in json) {
        sheet.innerHTML += `<div class="sheet-item hvr-grow-rotate"> Name: ${json[x]["name"]} <br>By who: ${json[x]["by who"]} <br>Format: ${json[x]["format"]} <br>Picture: <img src="${json[x]["picture"]}" class="sheet-image"> <br>Year of gain: ${json[x]["year of gain"]} <br>About: ${json[x]["about"]}</div>`;
    }
}

(function ($) {
	$(document).ready(function () {
		$("[title]").style_my_tooltips({
			tip_follows_cursor: true,
			tip_delay_time: 10,
			tip_fade_speed: 10,
			attribute: "title"
		});
	});
})(jQuery);

start(url);
