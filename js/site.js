(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  var form = document.querySelector("#enquiry");
  if (!form) return;

  var intent = document.querySelector("#intent");
  var params = new URLSearchParams(window.location.search);
  var requested = params.get("intent");
  if (intent && requested && intent.querySelector('option[value="' + requested + '"]')) {
    intent.value = requested;
  }

  var applyNote = document.querySelector("#apply-note");
  var sendActions = document.querySelector("#send-actions");
  var continueApply = document.querySelector("#continue-apply");

  function syncIntent() {
    var applying = intent && intent.value === "application";
    if (applyNote) applyNote.hidden = !applying;
    if (sendActions) sendActions.hidden = applying;
    if (continueApply) continueApply.hidden = !applying;
  }

  if (intent) {
    intent.addEventListener("change", syncIntent);
    syncIntent();
  }

  function readDraft() {
    return {
      intent: intent ? intent.value : "session",
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      level: form.level.value,
      message: form.message.value.trim()
    };
  }

  function validate() {
    var error = document.querySelector("#enquiry-error");
    var data = readDraft();
    var missing = !data.name || !data.email || !data.phone;
    ["name", "email", "phone"].forEach(function (key) {
      form[key].classList.toggle("is-invalid", !form[key].value.trim());
      form[key].setAttribute("aria-invalid", form[key].value.trim() ? "false" : "true");
    });
    if (missing) {
      error.hidden = false;
      error.textContent = "Add your name, email, and a phone or WhatsApp number so we can reply.";
      return null;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      form.email.classList.add("is-invalid");
      form.email.setAttribute("aria-invalid", "true");
      error.hidden = false;
      error.textContent = "Enter an email address we can reply to.";
      return null;
    }
    error.hidden = true;
    return data;
  }

  function messageFor(data) {
    var intentLabel = {
      session: "Free session",
      question: "Question",
      application: "Application"
    }[data.intent] || data.intent;
    return [
      "IMIC International Academy",
      "Intent: " + intentLabel,
      "Name: " + data.name,
      "Email: " + data.email,
      "Phone: " + data.phone,
      "Level: " + data.level,
      data.message ? "Message: " + data.message : ""
    ].filter(Boolean).join("\n");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var data = validate();
    if (!data) return;
    if (data.intent === "application") {
      sessionStorage.setItem("imic-draft", JSON.stringify(data));
      window.location.href = "apply.html";
      return;
    }
    var text = messageFor(data);
    var channel = event.submitter && event.submitter.dataset.channel;
    if (channel === "email") {
      window.location.href = "mailto:info@imicacademyint.org?subject=" + encodeURIComponent("IMIC enquiry") + "&body=" + encodeURIComponent(text);
    } else {
      window.location.href = "https://wa.me/233591320653?text=" + encodeURIComponent(text);
    }
    var success = document.querySelector("#enquiry-success");
    if (success) {
      form.hidden = true;
      success.hidden = false;
    }
  });
})();
