// ===== Booking calendar =====
(() => {
  const grid = document.getElementById("calGrid");
  const title = document.getElementById("calTitle");
  const prevBtn = document.getElementById("calPrev");
  const nextBtn = document.getElementById("calNext");
  const form = document.getElementById("bookingForm");
  if (!grid || !title) return;

  const MONTHS = [
    "JANUARY",
    "FEBRUARY",
    "MARCH",
    "APRIL",
    "MAY",
    "JUNE",
    "JULY",
    "AUGUST",
    "SEPTEMBER",
    "OCTOBER",
    "NOVEMBER",
    "DECEMBER",
  ];
  const DOW = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  let viewYear = 2025;
  let viewMonth = 6; // July (0-based)
  let selected = null;

  const render = () => {
    title.textContent = `${MONTHS[viewMonth]} ${viewYear}`;

    const first = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const startDow = first.getDay();

    grid.innerHTML = "";

    // Day-of-week labels
    DOW.forEach((d) => {
      const el = document.createElement("div");
      el.className = "calendar__dow";
      el.textContent = d;
      grid.appendChild(el);
    });

    // Empty leading cells
    for (let i = 0; i < startDow; i++) {
      const el = document.createElement("div");
      el.className = "calendar__day is-empty";
      grid.appendChild(el);
    }

    // Day buttons
    for (let d = 1; d <= daysInMonth; d++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "calendar__day";
      btn.textContent = d;
      if (
        selected &&
        selected.year === viewYear &&
        selected.month === viewMonth &&
        selected.day === d
      ) {
        btn.classList.add("is-selected");
      }
      btn.addEventListener("click", () => {
        selected = { year: viewYear, month: viewMonth, day: d };
        render();
      });
      grid.appendChild(btn);
    }
  };

  prevBtn?.addEventListener("click", () => {
    viewMonth--;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear--;
    }
    render();
  });

  nextBtn?.addEventListener("click", () => {
    viewMonth++;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear++;
    }
    render();
  });

  // ===== Form submission (Web3Forms) =====
  // ===== Form submission (Local Backend) =====
  const submitBtn = document.getElementById("bookingSubmit");
  const statusEl = document.getElementById("bookingStatus");

  const showStatus = (msg, kind) => {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.classList.remove("is-success", "is-error");
    if (kind) statusEl.classList.add(`is-${kind}`);
  };

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    showStatus("", null);

    // Native HTML5 validity
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    if (!selected) {
      showStatus("Please pick a date on the calendar.", "error");
      return;
    }

    // Build readable date string from calendar selection
    const dateStr = `${MONTHS[selected.month]} ${selected.day}, ${selected.year}`;

    submitBtn?.classList.add("is-loading");
    submitBtn?.setAttribute("disabled", "true");
    showStatus("Sending your reservation…", null);

    try {
      const res = await fetch("http://localhost:3000/api/reserve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.querySelector('input[name="name"]').value.trim(),
          email: form.querySelector('input[name="email"]').value.trim(),
          phone: form.querySelector('input[name="phone"]').value.trim(),
          guests: form.querySelector('select[name="guests"]').value,
          date: dateStr,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        showStatus(
          `✓ Reservation received for ${dateStr}. We'll confirm by email shortly.`,
          "success",
        );
        form.reset();
        selected = null;
        render();
      } else {
        showStatus(
          data.message ||
            "Something went wrong. Please try again or call us directly.",
          "error",
        );
      }
    } catch (err) {
      showStatus(
        "Network error. Please check your connection and try again.",
        "error",
      );
    } finally {
      submitBtn?.classList.remove("is-loading");
      submitBtn?.removeAttribute("disabled");
    }
  });

  render();
})();
