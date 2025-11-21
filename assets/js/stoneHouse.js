const $cal = $(".villoz-datepicker");


const pad2 = n => String(n).padStart(2, "0");
const makeKey = (y, m0, d) => `${y}-${pad2(m0 + 1)}-${pad2(d)}`;   
const keyToNum = k => Number(k.replaceAll("-", ""));                
const onlyDate = iso => (iso || "").split("T")[0];                  

let reservedRanges = []; 

function isInAnyRange(key) {
  if (!reservedRanges.length) return false;
  const n = keyToNum(key);
  return reservedRanges.some(r => {
    const s = keyToNum(r.start);
    const e = keyToNum(r.end);
    return s <= n && n <= e; 
  });
}

function markReservedCells() {
  const $cells = $cal.find(".ui-datepicker-calendar td[data-month][data-year]");
  $cells.each(function () {
    const $td = $(this);
    const txt = $td.text().trim();
    if (!txt) return;

    const y = +$td.data("year");
    const m0 = +$td.data("month");   
    const d = parseInt(txt, 10);
    if (!d) return;

    const key = makeKey(y, m0, d);

    if (isInAnyRange(key)) {
      $td.addClass("reserved");
      $td.find("a,span").css("pointer-events", "none");
    } else {
      $td.removeClass("reserved");
      $td.find("a,span").css("pointer-events", "");
    }
  });
}

if ($cal.hasClass("hasDatepicker")) { $cal.datepicker("destroy"); $cal.empty(); }

$cal.datepicker({
  dateFormat: "yy-mm-dd",
  onChangeMonthYear: function () { setTimeout(markReservedCells, 0); },
  onSelect: function () { setTimeout(markReservedCells, 0); }
});

setTimeout(markReservedCells, 0);

const observer = new MutationObserver(() => requestAnimationFrame(markReservedCells));
observer.observe($cal[0], { childList: true, subtree: true });

async function fetchReservations(propertyId) {
  const token = localStorage.getItem("authToken");
  const res = await fetch("API", {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error(`Rezervasyonlar alınamadı: ${res.status} ${res.statusText}`);
  const data = await res.json(); 
  return data.map(r => ({
    start: onlyDate(r.startTime),
    end:   onlyDate(r.endTime)
  }));
}

function setRanges(ranges) {
  reservedRanges = ranges.map(r => {
    if (!r?.start || !r?.end) return null;
    const s = r.start.trim();
    const e = r.end.trim();
    if (!s || !e) return null;
    if (keyToNum(s) <= keyToNum(e)) return { start: s, end: e };
    return { start: e, end: s };
  }).filter(Boolean);

  $cal.datepicker("refresh");
  markReservedCells();
}


(async function initReservations() {
  try {
    const propertyId = 10; 
    const ranges = await fetchReservations(propertyId);
    setRanges(ranges);
  } catch (err) {
    console.error(err);
  }
})();
