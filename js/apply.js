(function () {
  var form = document.querySelector("#application");
  if (!form) return;

  var steps = Array.prototype.slice.call(form.querySelectorAll("[data-step]"));
  var bars = Array.prototype.slice.call(document.querySelectorAll(".progress span"));
  var status = document.querySelector("#step-status");
  var error = document.querySelector("#apply-error");
  var index = 0;
  var titles = ["The learner", "How to reach you", "Review and send"];

  function field(name) {
    return form.elements[name];
  }

  function who() {
    var chosen = form.querySelector('input[name="who"]:checked');
    return chosen ? chosen.value : "self";
  }

  function syncWho() {
    var child = who() === "child";
    document.querySelectorAll("[data-child]").forEach(function (node) {
      node.hidden = !child;
    });
    field("guardian").required = child;
    field("relationship").required = child;
    field("dob").required = child;
  }

  function mark(el, bad) {
    el.classList.toggle("is-invalid", bad);
    el.setAttribute("aria-invalid", bad ? "true" : "false");
  }

  function showError(text) {
    error.hidden = !text;
    error.textContent = text || "";
  }

  function validateStep(stepIndex) {
    showError("");
    if (stepIndex === 0) {
      var given = field("given").value.trim();
      var surname = field("surname").value.trim();
      mark(field("given"), !given);
      mark(field("surname"), !surname);
      var dob = field("dob").value;
      var dobBad = who() === "child" && !dob;
      mark(field("dob"), dobBad);
      if (!given || !surname || dobBad) {
        showError(dobBad ? "Add the learner’s name and date of birth so we can place the right group." : "Add the learner’s given name and surname.");
        return false;
      }
      if (dob && dob > new Date().toISOString().slice(0, 10)) {
        mark(field("dob"), true);
        showError("Date of birth cannot be in the future.");
        return false;
      }
    }
    if (stepIndex === 1) {
      var email = field("email").value.trim();
      var phone = field("phone").value.trim();
      var guardian = field("guardian").value.trim();
      var emailBad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      mark(field("email"), emailBad);
      mark(field("phone"), !phone);
      mark(field("guardian"), who() === "child" && !guardian);
      if (emailBad || !phone || (who() === "child" && !guardian)) {
        showError("Add a reachable email, a phone or WhatsApp number, and the parent or guardian if this is for a child.");
        return false;
      }
    }
    return true;
  }

  function review() {
    var dob = field("dob").value;
    var dobLabel = dob ? dob.split("-").reverse().join("/") : "Not given";
    var rows = [
      ["For", who() === "child" ? "My child" : "Myself"],
      ["Learner", field("given").value.trim() + " " + field("surname").value.trim()],
      ["Date of birth", dobLabel],
      ["Goal", field("goal").selectedOptions[0].text],
      ["Level", field("level").selectedOptions[0].text],
      ["Format", field("format").selectedOptions[0].text],
      ["Email", field("email").value.trim()],
      ["Phone", field("phone").value.trim()]
    ];
    if (who() === "child") {
      rows.push(["Guardian", field("guardian").value.trim()]);
      rows.push(["Relationship", field("relationship").value.trim() || "Not given"]);
    }
    if (field("note").value.trim()) rows.push(["Note", field("note").value.trim()]);
    var list = document.querySelector("#review-list");
    list.innerHTML = "";
    rows.forEach(function (row) {
      var wrap = document.createElement("div");
      var dt = document.createElement("dt");
      var dd = document.createElement("dd");
      dt.textContent = row[0];
      dd.textContent = row[1];
      wrap.appendChild(dt);
      wrap.appendChild(dd);
      list.appendChild(wrap);
    });
  }

  function show(next, moveFocus) {
    index = next;
    steps.forEach(function (step, stepIndex) {
      step.hidden = stepIndex !== index;
    });
    bars.forEach(function (bar, barIndex) {
      bar.classList.toggle("is-on", barIndex === index);
      bar.classList.toggle("is-done", barIndex < index);
    });
    status.textContent = "Step " + (index + 1) + " of 3 · " + titles[index];
    if (index === 2) review();
    var heading = steps[index].querySelector("h2");
    if (moveFocus && heading) heading.focus();
  }

  function prefill() {
    var raw = sessionStorage.getItem("imic-draft");
    if (!raw) return;
    try {
      var data = JSON.parse(raw);
      if (data.name) {
        var parts = data.name.split(/\s+/);
        field("given").value = parts.shift() || "";
        field("surname").value = parts.join(" ");
      }
      if (data.email) field("email").value = data.email;
      if (data.phone) field("phone").value = data.phone;
      if (data.level && field("level").querySelector('option[value="' + data.level + '"]')) {
        field("level").value = data.level;
      }
      if (data.message) field("note").value = data.message;
    } catch (error) {
      sessionStorage.removeItem("imic-draft");
    }
  }

  var params = new URLSearchParams(window.location.search);
  if (params.get("level") && field("level").querySelector('option[value="' + params.get("level") + '"]')) {
    field("level").value = params.get("level");
  }
  if (params.get("who") === "child") {
    form.querySelector('input[value="child"]').checked = true;
  }

  form.querySelectorAll('input[name="who"]').forEach(function (input) {
    input.addEventListener("change", syncWho);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
  });

  form.addEventListener("click", function (event) {
    var button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.dir === "next") {
      if (!validateStep(index)) return;
      show(Math.min(index + 1, steps.length - 1), true);
    }
    if (button.dataset.dir === "back") {
      showError("");
      show(Math.max(index - 1, 0), true);
    }
    if (button.dataset.channel) {
      if (!validateStep(0) || !validateStep(1)) {
        show(0, true);
        return;
      }
      var lines = [
        "IMIC application",
        "For: " + (who() === "child" ? "My child" : "Myself"),
        "Learner: " + field("given").value.trim() + " " + field("surname").value.trim(),
        "Date of birth: " + (field("dob").value ? field("dob").value.split("-").reverse().join("/") : "Not given"),
        "Goal: " + field("goal").selectedOptions[0].text,
        "Level: " + field("level").selectedOptions[0].text,
        "Format: " + field("format").selectedOptions[0].text,
        "Email: " + field("email").value.trim(),
        "Phone: " + field("phone").value.trim()
      ];
      if (who() === "child") {
        lines.push("Guardian: " + field("guardian").value.trim());
        lines.push("Relationship: " + (field("relationship").value.trim() || "Not given"));
      }
      if (field("note").value.trim()) lines.push("Note: " + field("note").value.trim());
      var text = lines.join("\n");
      sessionStorage.removeItem("imic-draft");
      if (button.dataset.channel === "email") {
        window.location.href = "mailto:info@imicacademyint.org?subject=" + encodeURIComponent("IMIC application") + "&body=" + encodeURIComponent(text);
      } else {
        window.location.href = "https://wa.me/233591320653?text=" + encodeURIComponent(text);
      }
      document.querySelector("#apply-success").hidden = false;
      form.hidden = true;
    }
  });

  prefill();
  syncWho();
  show(0);
})();
