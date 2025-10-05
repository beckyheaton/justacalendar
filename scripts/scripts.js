/* Simple client-side calendar with localStorage persistence */

const grid = document.getElementById('grid');
const monthLabel = document.getElementById('monthLabel');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const dlg = document.getElementById('eventDialog');
const dlgDateLabel = document.getElementById('dialogDateLabel');
const eventText = document.getElementById('eventText');
const deleteBtn = document.getElementById('deleteBtn');
const saveBtn = document.getElementById('saveBtn');

let viewYear, viewMonth; // month is 0-11
let selectedISO = null;

const STORAGE_KEY = 'justacalendar.events.v1';

function loadEvents() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
    catch { return {}; }
}
function saveEvents(map) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}

/* Helpers */
function pad(n) { return String(n).padStart(2, '0'); }
function toISO(y, m, d) { return `${y}-${pad(m+1)}-${pad(d)}`; }
function fromISO(iso) { const [y, m, d] = iso.split('-').map(Number); return { y, m: m-1, d }; }
function monthName(y, m) {
    return new Date(y, m, 1).toLocaleString(undefined, { month: 'long', year: 'numeric' });
}

/* Build calendar grid for current view */
function render() {
    monthLabel.textContent = monthName(viewYear, viewMonth);
    grid.innerHTML = '';

    const first = new Date(viewYear, viewMonth, 1);
    const startDay = (first.getDay() + 6) % 7; // Mon=0 … Sun=6
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    // we’ll show a 6x7 grid, including leading/trailing days
    const cells = 42;
    const events = loadEvents();
    const todayISO = toISO(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());

    for (let i = 0; i < cells; i++) {
        const cell = document.createElement('div');
        cell.className = 'day';
        const dayNum = i - startDay + 1;

        let y = viewYear, m = viewMonth, d = dayNum;
        if (dayNum < 1) {
            const prevDate = new Date(viewYear, viewMonth, 0);
            y = prevDate.getFullYear(); m = prevDate.getMonth(); d = prevDate.getDate() + dayNum;
            cell.classList.add('outside');
        } else if (dayNum > daysInMonth) {
            const nextDate = new Date(viewYear, viewMonth + 1, 0);
            y = nextDate.getFullYear(); m = nextDate.getMonth(); d = dayNum - daysInMonth;
            cell.classList.add('outside');
        }

        const iso = toISO(y, m, d);
        const number = document.createElement('div');
        number.className = 'number';
        number.textContent = d;

        const eventsBox = document.createElement('div');
        eventsBox.className = 'events';
        if (events[iso]) {
            eventsBox.textContent = events[iso];
            cell.classList.add('has-event');
        }

        if (iso === todayISO) cell.classList.add('today');

        cell.appendChild(number);
        cell.appendChild(eventsBox);

        cell.role = 'gridcell';
        cell.tabIndex = 0;
        cell.ariaLabel = `Open events for ${iso}`;
        cell.addEventListener('click', () => openDialog(iso));
        cell.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDialog(iso); }
        });

        grid.appendChild(cell);
    }
}

function openDialog(iso) {
    selectedISO = iso;
    dlgDateLabel.textContent = new Date(...Object.values(fromISO(iso))).toDateString();
    const events = loadEvents();
    eventText.value = events[iso] || '';
    deleteBtn.style.display = events[iso] ? 'inline-block' : 'none';
    dlg.showModal();
}

deleteBtn.addEventListener('click', () => {
    const events = loadEvents();
    delete events[selectedISO];
    saveEvents(events);
    dlg.close();
    render();
});

saveBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const text = eventText.value.trim();
    const events = loadEvents();
    if (text) events[selectedISO] = text;
    else delete events[selectedISO];
    saveEvents(events);
    dlg.close();
    render();
});

prevBtn.addEventListener('click', () => {
    if (viewMonth === 0) { viewMonth = 11; viewYear--; } else { viewMonth--; }
    render();
});
nextBtn.addEventListener('click', () => {
    if (viewMonth === 11) { viewMonth = 0; viewYear++; } else { viewMonth++; }
    render();
});

/* init */
(function init() {
    const now = new Date();
    viewYear = now.getFullYear();
    viewMonth = now.getMonth();
    render();
})();
