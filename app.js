// SPIRACTIVE Trading Intelligence — storefront behaviour. No external requests are made by this file.
(function () {
  "use strict";

  // ---- CONFIGURE AT LAUNCH -------------------------------------------------
  // TODO(Floyd): paste your three payment links (Stripe or Gumroad) here. Buttons stay inert until you do.
  var PAYMENT_LINKS = {
    "reality-check": "https://buy.stripe.com/4gM28r79Ybzt9dVawL4Ni00",        // $99 — Strategy Reality Check (founding-client price)
    "robustness-audit": "https://buy.stripe.com/28E7sLcui6f93TB9sH4Ni01",     // $199 — Robustness Audit (founding-client price)
    "full-quant-validation": "https://buy.stripe.com/dRmcN53XM0UPgGn20f4Ni02" // $329 — Full Quant Validation (founding-client price)
  };
  // Intake inbox used by the email fallback until a form endpoint exists.
  var INTAKE_EMAIL = "hello@spiractivetrade.com";
  // --------------------------------------------------------------------------

  // mobile nav
  var toggle = document.getElementById("navToggle");
  var nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") nav.classList.remove("open");
    });
  }

  // payment buttons: wire real Stripe links when configured; otherwise explain, don't fake it
  var note = document.getElementById("paymentNote");
  document.querySelectorAll(".btn-pay").forEach(function (btn) {
    var tier = btn.getAttribute("data-tier");
    var link = PAYMENT_LINKS[tier];
    if (link) {
      btn.href = link;
      btn.target = "_blank";
      btn.rel = "noopener";
    } else {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        if (note) {
          note.textContent = "Checkout activates at launch — the payment link for this tier has not been connected yet. " +
            "You can still get started below and we will invoice you.";
          note.style.color = "#b91c1c";
        }
        var intake = document.getElementById("intake");
        if (intake) intake.scrollIntoView({ behavior: "smooth" });
      });
    }
  });

  // intake forms (quick homepage form + full technical intake): POST to a configured
  // endpoint, else fall back to a pre-filled email draft
  document.querySelectorAll("[data-intake-form]").forEach(function (form) {
    var formNote = form.querySelector("[data-form-note]");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var data = new FormData(form);
      var endpoint = form.getAttribute("data-form-endpoint") || "";

      var lines = [];
      data.forEach(function (value, key) {
        if (key === "objective") return;
        lines.push(key.replace(/_/g, " ") + ": " + value);
      });
      var objectives = data.getAll("objective");
      if (objectives.length) lines.push("testing objectives: " + objectives.join(", "));
      var body = lines.join("\n");

      if (endpoint) {
        fetch(endpoint, { method: "POST", body: data })
          .then(function (r) {
            if (!r.ok) throw new Error("HTTP " + r.status);
            form.reset();
            if (formNote) {
              formNote.textContent = "Received. We reply within one business day with next steps.";
              formNote.className = "form-note ok";
            }
          })
          .catch(function () {
            if (formNote) {
              formNote.textContent = "Submission failed — please email this brief to " + INTAKE_EMAIL + " instead.";
              formNote.className = "form-note err";
            }
          });
      } else {
        var kind = form.getAttribute("data-intake-kind") === "discretionary" ? "Discretionary research enquiry" : "Strategy intake";
        var subject = kind + " — " + (data.get("strategy_name") || data.get("name") || "new client");
        window.location.href = "mailto:" + INTAKE_EMAIL +
          "?subject=" + encodeURIComponent(subject) +
          "&body=" + encodeURIComponent(body);
        if (formNote) {
          formNote.textContent = "Your email app opened with the brief pre-filled — just press send.";
          formNote.className = "form-note ok";
        }
      }
    });
  });
})();
