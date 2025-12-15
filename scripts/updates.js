 const updatesSheetURL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTMnmPwKAFmx3rkxh-pEx7IN6yM0dB-l0b442K8-YdwYxXOMrpqg8twLFTO3vz9axsrBC6jvv7bzbLE/pub?output=csv';

async function loadUpdates() {
  try {
    const response = await fetch(updatesSheetURL);
    const csvText = await response.text();

    const parsed = Papa.parse(csvText, { header: false, skipEmptyLines: true });
    const container = document.getElementById('updatecontainer');
    container.innerHTML = '';

    parsed.data.forEach(row => {
      const date = row[0]?.trim();
      const update = row[1]?.trim();
      if (date && update) {
        const div = document.createElement('div');
        div.innerHTML = `<strong>${date}</strong><br>${update}<hr>`;
        container.appendChild(div);
      }
    });
  } catch (error) {
    console.error('Error fetching updates:', error);
  }
}

loadUpdates();