// scripts/code-table.js

// Replace with your own ID and tab name
var SPREADSHEET_ID_AND_TAB = "1oI-z4nnDzv1ezf5z32wI_OqHp9NeUnXd-hJuvKQFaL8/Events";

// Helper: parse AU date "DD/MM/YYYY" -> Date
function parseAUDate(s) {
  if (!s) return new Date(0);
  const [d, m, y] = s.split(/[\/\-]/).map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

$(document).ready(function () {
  $.getJSON("https://opensheet.elk.sh/" + SPREADSHEET_ID_AND_TAB, function (rows) {
    console.log(rows); // you’ll see objects like { Date: "06/10/2025", Name: "Magic", Symbol: "🦋" }

    // Optional: filter out truly empty rows
    rows = rows.filter(r => r.Date || r.Name || r.Symbol);

    // Sort ascending by Date
    rows.sort((a, b) => parseAUDate(a.Date) - parseAUDate(b.Date));

    // Build table header
    const $table = $("#table");
    $table.html(`
      <thead>
        <tr>
          <th>Date</th>
          <th>Name</th>
          <th>Symbol</th>
        </tr>
      </thead>
      <tbody></tbody>
    `);

    const $tbody = $table.find("tbody");

    rows.forEach((row) => {
      // If you add a URL column later, this will auto-link the name
      const nameCell = row.URL
        ? `<a href="${row.URL}" target="_blank" rel="noopener">${row.Name || ""}</a>`
        : (row.Name || "");

      const tr = `
        <tr>
          <td>${row.Date || ""}</td>
          <td>${nameCell}</td>
          <td>${row.Symbol || ""}</td>
        </tr>
      `;
      $tbody.append(tr);
    });
  });
});
