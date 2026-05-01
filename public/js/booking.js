// public/js/booking.js
// Handles form submission → sends data to local Node.js backend

document.addEventListener('DOMContentLoaded', () => {
  const form      = document.getElementById('bookingForm');
  const submitBtn = document.getElementById('bookingSubmit');
  const statusEl  = document.getElementById('bookingStatus');

  if (!form) return;

  // ── Helpers ──────────────────────────────────────────────────
  function showStatus(msg, kind) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.className   = 'booking-form__status' + (kind ? ' is-' + kind : '');
  }

  function setLoading(on) {
    if (!submitBtn) return;
    submitBtn.disabled = on;
    submitBtn.classList.toggle('is-loading', on);
  }

  // ── Submit ────────────────────────────────────────────────────
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    showStatus('', null);

    // Read values
    const name   = form.querySelector('[name="name"]')?.value.trim()   || '';
    const email  = form.querySelector('[name="email"]')?.value.trim()  || '';
    const phone  = form.querySelector('[name="phone"]')?.value.trim()  || '';
    const guests = form.querySelector('[name="guests"]')?.value        || '';

    // Get selected date from calendar (set by calendar.js as window.selectedDate)
    const date = window.selectedDate || '';

    // ── Validation ──────────────────────────────────────────────
    if (!guests)  return showStatus('Please select number of guests.', 'error');
    if (!name)    return showStatus('Please enter your name.', 'error');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
                  return showStatus('Please enter a valid email address.', 'error');
    if (!/^\+?[\d\s\-()\u200d]{7,}$/.test(phone))
                  return showStatus('Please enter a valid phone number.', 'error');
    if (!date)    return showStatus('Please select a date on the calendar.', 'error');

    // ── Send ────────────────────────────────────────────────────
    setLoading(true);
    showStatus('Sending your reservation…', null);

    try {
      const res  = await fetch('/api/reserve', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ name, email, phone, guests, date }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        showStatus(`✓ Reservation received for ${date}. We'll confirm by email shortly.`, 'success');
        form.reset();
        // Reset calendar selection
        window.selectedDate = null;
        if (typeof render === 'function') render();
      } else {
        showStatus(data.message || 'Something went wrong. Please try again.', 'error');
      }
    } catch {
      showStatus('Network error. Please check your connection and try again.', 'error');
    } finally {
      setLoading(false);
    }
  });
});
