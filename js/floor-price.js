// Fills <span data-floor="PROPERTY_ID">$135</span> with the lowest open nightly rate
// for the next 45 days, the same number the booking card shows. Static text stays if it fails.
(function () {
  document.querySelectorAll('[data-floor]').forEach(async function (el) {
    try {
      const res  = await fetch('/.netlify/functions/get-floor-price?property_id=' + el.dataset.floor);
      const data = await res.json();
      if (data.floor_dollars) el.textContent = '$' + Math.round(data.floor_dollars).toLocaleString('en-US');
    } catch { /* keep static text */ }
  });
})();
