let contacts = [];

// ⬇️ Sauvegarde et chargement
function saveContacts() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
}

function loadContacts() {
  const data = localStorage.getItem("contacts");
  if (data) {
    try {
      contacts = JSON.parse(data);
    } catch {
      contacts = [];
    }
  }
}

// 🔁 Affichage
function renderContacts(filter = "") {
  const tbody = document.querySelector("#contactsTable tbody");
  tbody.innerHTML = "";

  contacts
    .filter(c => c.name.toLowerCase().includes(filter.toLowerCase()))
    .forEach((c, i) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${c.name}</td>
        <td>${c.email}</td>
        <td>${c.tel}</td>
        <td>
          <button onclick="editContact(${i})">✏️</button>
          <button onclick="deleteContact(${i})">🗑️</button>
          <button onclick="printCard(${i})">📄</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

  saveContacts();
  updateNameSuggestions();
}

// 🧠 Suggestions de nom
function updateNameSuggestions() {
  const list = document.getElementById("nameSuggestions");
  const names = [...new Set(contacts.map(c => c.name))];
  list.innerHTML = names.map(n => `<option value="${n}">`).join("");
}

// ➕ Ajouter
document.getElementById("form").addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const tel = document.getElementById("tel").value.trim();

  if (name && email && tel) {
    contacts.push({ name, email, tel });
    renderContacts();
    e.target.reset();
  }
});

// 🔍 Rechercher
document.getElementById("search").addEventListener("input", e => {
  renderContacts(e.target.value);
});

// ✏️ Modifier
function editContact(index) {
  const c = contacts[index];
  const name = prompt("Nom :", c.name);
  const email = prompt("Email :", c.email);
  const tel = prompt("Téléphone :", c.tel);
  if (name && email && tel) {
    contacts[index] = { name, email, tel };
    renderContacts();
  }
}

// 🗑️ Supprimer
function deleteContact(index) {
  if (confirm("Supprimer ce contact ?")) {
    contacts.splice(index, 1);
    renderContacts();
  }
}

// 📤 Export Excel
function exportToExcel() {
  const sheet = XLSX.utils.json_to_sheet(contacts);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Contacts");
  XLSX.writeFile(book, "CarnetAdresses.xlsx");
}

// 🖨️ Imprimer tout
function printPDF() {
  window.print();
}

// ↕️ Tri
let sortDir = 1;
let lastField = "";
function sortContacts(field) {
  if (lastField === field) sortDir *= -1;
  else sortDir = 1;
  lastField = field;

  contacts.sort((a, b) =>
    a[field].localeCompare(b[field]) * sortDir
  );
  renderContacts(document.getElementById("search").value);
}

// 📄 Impression fiche avec QR code (popup)
function printCard(index) {
  const c = contacts[index];
  const vCard = `
BEGIN:VCARD
VERSION:3.0
N:${c.name}
EMAIL:${c.email}
TEL:${c.tel}
END:VCARD
  `.trim();

  const popup = window.open('', '_blank', 'width=400,height=600');
  popup.document.write(`
    <html>
      <head>
        <title>Fiche - ${c.name}</title>
        <style>
          body { font-family: sans-serif; text-align: center; padding: 30px; }
          .card { border: 2px dashed #444; padding: 20px; margin: auto; max-width: 300px; }
          canvas { margin-top: 15px; }
        </style>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/qrious/4.0.2/qrious.min.js"></script>
      </head>
      <body>
        <div class="card">
          <h2>${c.name}</h2>
          <p><strong>Email :</strong> ${c.email}</p>
          <p><strong>Téléphone :</strong> ${c.tel}</p>
          <canvas id="qrCode"></canvas>
        </div>
        <script>
          new QRious({
            element: document.getElementById("qrCode"),
            value: \`${vCard}\`,
            size: 180,
            level: "H"
          });
          setTimeout(() => {
            window.print();
            window.onafterprint = () => window.close();
          }, 300);
        </script>
      </body>
    </html>
  `);
}

// 🚀 Init
loadContacts();
renderContacts();
