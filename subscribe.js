/*
  Newsletter backend: Google Form (free, static-site friendly).

  The website posts directly to the Google Form below. Responses collect in
  Google Forms / Sheets for the alert-sending process.

  Privacy rules locked here:
  - Date of birth is NEVER sent, even though the Google Form has an optional
    DOB question. Its entry ID is intentionally not configured below.
  - Height and chest are NEVER sent.
  - Only email, alert type, preferred state(s), job domain(s), education,
    gender (optional) and the exact consent text are sent.

  Google Forms does not return a readable success response to a static page
  (the request is no-cors), so the site honestly says the request was
  submitted rather than claiming confirmed delivery.
*/
window.NEWSLETTER_CONFIG = {
  mode: "google-form",
  googleForm: {
    action: "https://docs.google.com/forms/d/e/1FAIpQLSdv2KHAyhL9M4IpZcBoHOp-4kHQU3oTun1sIJxVBi-41wt0dw/formResponse",
    fields: {
      email: "entry.1749951760",
      alertType: "entry.1761176466",
      preferredStates: "entry.305024436",
      jobDomains: "entry.568562069",
      education: "entry.1651208727",
      gender: "entry.505704200",
      // entry.1414368251 is the form's optional Date of Birth question.
      // It is deliberately NOT used: DOB is never sent from this website.
      consent: "entry.735336043"
    },
    // Exact option text from the Google Form. Do not reword these values.
    options: {
      alertTypes: ["Central", "State", "Both"],
      jobDomains: [
        "Police", "Defence", "SSC", "Railway", "Banking", "Teaching",
        "Health", "Engineering", "Court", "PSU", "Other"
      ],
      // Exact same education list as the Eligibility Checker. The Google
      // Form Education options must match these texts exactly.
      education: [
        "Below 10th", "10th Pass", "12th Pass", "ITI", "Diploma",
        "Graduate", "B.Tech / B.E.", "MBBS / BDS", "B.Ed",
        "CA / CMA / CS", "Post Graduate / Master", "M.Phil", "PhD"
      ],
      gender: ["Male", "Female"],
      consent: "I agree to receive Government Job Eligibility Checker job alert emails and understand I can unsubscribe at any time."
    }
  }
};

(function () {
  "use strict";

  var STATES = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
    "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
    "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim",
    "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
    "West Bengal", "Andaman and Nicobar Islands", "Chandigarh",
    "Dadra and Nagar Haveli and Daman and Diu", "Delhi",
    "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
  ];

  // Separate chips, exactly matching the Google Form Job Domain options.
  var DOMAINS = window.NEWSLETTER_CONFIG.googleForm.options.jobDomains.slice();
  var EDUCATION_OPTIONS = window.NEWSLETTER_CONFIG.googleForm.options.education.slice();
  var GENDER_OPTIONS = window.NEWSLETTER_CONFIG.googleForm.options.gender.slice();
  var CONSENT_TEXT = window.NEWSLETTER_CONFIG.googleForm.options.consent;

  var STATE_CODES = {
    JH: "Jharkhand", UP: "Uttar Pradesh", BR: "Bihar", MP: "Madhya Pradesh",
    RJ: "Rajasthan", DL: "Delhi", UK: "Uttarakhand", WB: "West Bengal",
    TN: "Tamil Nadu", HP: "Himachal Pradesh", TG: "Telangana",
    LA: "Ladakh", AS: "Assam", GA: "Goa", OD: "Odisha", GJ: "Gujarat",
    DNH: "Dadra and Nagar Haveli and Daman and Diu",
    JK: "Jammu and Kashmir", KA: "Karnataka", AP: "Andhra Pradesh",
    KL: "Kerala", ML: "Meghalaya", MZ: "Mizoram", SK: "Sikkim"
  };

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function chips(prefix, name, values, checkedValues) {
    return values.map(function (value, index) {
      var id = prefix + "-" + name + "-" + index;
      var checked = checkedValues.indexOf(value) !== -1 ? " checked" : "";
      return '<label class="prefChip" for="' + id + '">' +
        '<input type="checkbox" id="' + id + '" name="' + prefix + "-" + name + '" value="' + esc(value) + '"' + checked + '>' +
        '<span>' + esc(value) + '</span></label>';
    }).join("");
  }

  function savedPreferences() {
    try {
      return JSON.parse(localStorage.getItem("jobAlertPreferences") || "{}");
    } catch (e) {
      return {};
    }
  }

  // Migrate preferences saved by the older combined-chip version.
  function normalizeSaved(saved) {
    var gov = saved.governmentType || ["Central", "State"];
    gov = gov.map(function (value) {
      if (value === "Central Government") return "Central";
      if (value === "State Government") return "State";
      return value;
    }).filter(function (value) { return value === "Central" || value === "State"; });
    if (!gov.length) gov = ["Central", "State"];

    var domains = [];
    (saved.jobDomains || []).forEach(function (value) {
      if (value === "Police / Defence") domains.push("Police", "Defence");
      else if (value === "Judiciary / Court") domains.push("Court");
      else if (DOMAINS.indexOf(value) !== -1) domains.push(value);
    });

    var preferredStates = (saved.preferredStates || []).filter(function (value) {
      return STATES.indexOf(value) !== -1;
    });
    if (!preferredStates.length) preferredStates = ["Jharkhand"];

    return {
      governmentType: gov,
      preferredStates: preferredStates,
      jobDomains: domains,
      education: mapEducation(saved.education),
      gender: mapGender(saved.gender)
    };
  }

  function optionTags(values, selected, blankLabel) {
    var html = '<option value="">' + esc(blankLabel) + '</option>';
    return html + values.map(function (value) {
      return '<option value="' + esc(value) + '"' + (value === selected ? " selected" : "") + '>' + esc(value) + '</option>';
    }).join("");
  }

  function renderForm(container) {
    var source = container.getAttribute("data-source") || "subscribe-page";
    var prefix = source === "eligibility" ? "eligAlerts" : "sub";
    var saved = normalizeSaved(savedPreferences());

    container.innerHTML =
      '<form class="newsletterForm" novalidate>' +
        '<label for="' + prefix + '-email">Email address <span class="required">*</span></label>' +
        '<input type="email" id="' + prefix + '-email" name="email" placeholder="you@example.com" autocomplete="email" required>' +

        '<fieldset class="prefGroup"><legend>Which government jobs?</legend>' +
          '<p class="small prefHint">Choose Central, State, or both.</p>' +
          '<div class="prefChips prefChipsLarge">' +
            chips(prefix, "government", ["Central", "State"], saved.governmentType) +
          '</div></fieldset>' +

        '<fieldset class="prefGroup stateSelectGroup"><legend>Select State(s) for Job Alerts <span class="required">*</span></legend>' +
          '<label for="' + prefix + '-states-select">Preferred state(s) - select one or more states</label>' +
          '<p class="small prefHint">Jharkhand is already selected. Tap / click more states to add them. On a computer, hold Ctrl (or Cmd on Mac) to select multiple states.</p>' +
          '<select id="' + prefix + '-states-select" class="stateMultiSelect" name="' + prefix + '-states-select" multiple size="8" aria-label="Select preferred states for job alerts">' +
            STATES.map(function (state) {
              return '<option value="' + esc(state) + '"' + (saved.preferredStates.indexOf(state) !== -1 ? " selected" : "") + '>' + esc(state) + '</option>';
            }).join("") +
          '</select>' +
          '<p class="small stateSelectedSummary" id="' + prefix + '-states-summary" aria-live="polite"></p>' +
          '<p class="small prefHint">Or tap the state buttons below:</p>' +
          '<div class="prefChips">' + chips(prefix, "states", STATES, saved.preferredStates) + '</div>' +
        '</fieldset>' +

        '<fieldset class="prefGroup"><legend>Job domain / category</legend>' +
          '<p class="small prefHint">Choose at least one, for example Police, Defence, SSC, Railway or Banking.</p>' +
          '<div class="prefChips">' + chips(prefix, "domains", DOMAINS, saved.jobDomains) + '</div>' +
        '</fieldset>' +

        '<div class="row">' +
          '<div><label for="' + prefix + '-education">Education <span class="optional">(optional)</span></label>' +
          '<select id="' + prefix + '-education" name="education">' +
            optionTags(EDUCATION_OPTIONS, saved.education, "Select education") +
          '</select></div>' +
          '<div><label for="' + prefix + '-gender">Gender <span class="optional">(optional)</span></label>' +
          '<select id="' + prefix + '-gender" name="gender">' +
            optionTags(GENDER_OPTIONS, saved.gender, "Select gender") +
          '</select></div>' +
        '</div>' +

        '<label class="consentBox" for="' + prefix + '-consent">' +
          '<input type="checkbox" id="' + prefix + '-consent" name="consent" required>' +
          '<span>' + esc(CONSENT_TEXT) + ' This is not a government website and no job is guaranteed.</span>' +
        '</label>' +

        '<input type="text" name="_honey" class="honeypot" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<button type="submit" class="subscribeBtn">Subscribe for Job Alerts</button>' +
        '<p class="formStatus" role="status" aria-live="polite"></p>' +
        '<p class="small privacyNote"><b>Privacy:</b> Your email and preferences are used only to send the job alerts you choose. We do not sell your email. ' +
        'Eligibility details stay in your browser unless you press Subscribe; even then, date of birth, height and chest are not sent. ' +
        'You can unsubscribe at any time from the unsubscribe form on the Subscribe page.</p>' +
      '</form>';

    var form = container.querySelector("form");
    wireStateSelector(form, prefix);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      handleSubmit(form, prefix, source);
    });

    if (source === "eligibility") {
      syncEligibilityPreferences(form, prefix);
      ["gender", "education", "state"].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.addEventListener("change", function () { syncEligibilityPreferences(form, prefix); });
      });
    }
  }

  // Keep the visible multi-select dropdown and the state chips in sync.
  // The chips remain the submitted source, so the Google Form mapping
  // (comma-separated Preferred State text) is unchanged.
  function updateStateSummary(form, prefix) {
    var selected = checkedValues(form, prefix + "-states");
    var summary = document.getElementById(prefix + "-states-summary");
    if (summary) {
      summary.textContent = selected.length
        ? "Selected state(s): " + selected.join(", ")
        : "No state selected yet. Please select at least one state.";
    }
    return selected;
  }

  function wireStateSelector(form, prefix) {
    var select = document.getElementById(prefix + "-states-select");
    var boxes = form.querySelectorAll('input[name="' + prefix + '-states"]');
    if (select) {
      select.addEventListener("change", function () {
        var chosen = Array.prototype.slice.call(select.selectedOptions)
          .map(function (option) { return option.value; });
        boxes.forEach(function (input) {
          input.checked = chosen.indexOf(input.value) !== -1;
        });
        updateStateSummary(form, prefix);
      });
    }
    boxes.forEach(function (input) {
      input.addEventListener("change", function () {
        if (select) {
          Array.prototype.forEach.call(select.options, function (option) {
            option.selected = checkedValues(form, prefix + "-states").indexOf(option.value) !== -1;
          });
        }
        updateStateSummary(form, prefix);
      });
    });
    updateStateSummary(form, prefix);
  }

  // On the eligibility page, reuse the profile already filled above so the
  // visitor only adds email + job preference. DOB/height/chest are not read.
  function syncEligibilityPreferences(form, prefix) {
    var genderEl = document.getElementById("gender");
    var educationEl = document.getElementById("education");
    var stateEl = document.getElementById("state");
    var genderSelect = document.getElementById(prefix + "-gender");
    var educationSelect = document.getElementById(prefix + "-education");

    if (genderEl && genderSelect) genderSelect.value = mapGender(genderEl.value);
    if (educationEl && educationSelect) {
      educationSelect.value = mapEducation(educationEl.options[educationEl.selectedIndex].textContent);
    }
    if (stateEl) {
      var stateName = STATE_CODES[stateEl.value];
      if (stateName) {
        form.querySelectorAll('input[name="' + prefix + '-states"]').forEach(function (input) {
          if (input.value === stateName) input.checked = true;
        });
        var stateSelect = document.getElementById(prefix + "-states-select");
        if (stateSelect) {
          Array.prototype.forEach.call(stateSelect.options, function (option) {
            if (option.value === stateName) option.selected = true;
          });
        }
        updateStateSummary(form, prefix);
      }
    }
  }

  function checkedValues(form, name) {
    return Array.prototype.slice.call(form.querySelectorAll('input[name="' + name + '"]:checked'))
      .map(function (input) { return input.value; });
  }

  function setStatus(form, message, kind) {
    var status = form.querySelector(".formStatus");
    status.textContent = message;
    status.className = "formStatus " + kind;
  }

  // Website government chips -> exact Google Form Alert Type option.
  function mapAlertType(governmentType) {
    var hasCentral = governmentType.indexOf("Central") !== -1;
    var hasState = governmentType.indexOf("State") !== -1;
    if (hasCentral && hasState) return "Both";
    if (hasCentral) return "Central";
    if (hasState) return "State";
    return "";
  }

  // Education is the exact Eligibility Checker list, sent as-is to the
  // Google Form. Only old saved values are migrated; ambiguous old values
  // ("Diploma / ITI", "Other") are cleared so the visitor chooses again.
  function mapEducation(value) {
    var text = String(value || "").trim();
    if (EDUCATION_OPTIONS.indexOf(text) !== -1) return text;
    if (text === "Post Graduate") return "Post Graduate / Master";
    return "";
  }

  function mapGender(value) {
    var text = String(value || "").trim();
    if (text === "M") return "Male";
    if (text === "F") return "Female";
    return GENDER_OPTIONS.indexOf(text) !== -1 ? text : "";
  }

  function validate(payload, form, prefix) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      setStatus(form, "Please enter a correct email address.", "error");
      document.getElementById(prefix + "-email").focus();
      return false;
    }
    if (!payload.alertType) {
      setStatus(form, "Please choose Central, State, or both.", "error");
      return false;
    }
    if ((payload.alertType === "State" || payload.alertType === "Both") && !payload.preferredStates.length) {
      setStatus(form, "Please select at least one state in the Select State(s) box for State Government alerts.", "error");
      var stateSelect = document.getElementById(prefix + "-states-select");
      if (stateSelect) stateSelect.focus();
      return false;
    }
    if (!payload.jobDomains.length) {
      setStatus(form, "Please choose at least one job domain, such as SSC, Railway or Police.", "error");
      return false;
    }
    if (!payload.consent) {
      setStatus(form, "Please tick the consent box so we can email you.", "error");
      document.getElementById(prefix + "-consent").focus();
      return false;
    }
    return true;
  }

  function backendReady() {
    var config = window.NEWSLETTER_CONFIG || {};
    var googleForm = config.googleForm || {};
    var fields = googleForm.fields || {};
    return config.mode === "google-form" && !!googleForm.action &&
      !!fields.email && !!fields.alertType && !!fields.preferredStates &&
      !!fields.jobDomains && !!fields.consent;
  }

  /*
    Build the exact Google Form payload.

    Subscribe: email, Alert Type (Central/State/Both), Preferred State as one
    comma-separated text value, one repeated Job Domain entry per selected
    domain chip, Education, Gender, and the exact consent text.

    Unsubscribe: the same form is used as an unsubscribe marker, because the
    form has no separate type question. Alert Type is Both, Preferred State
    is UNSUBSCRIBE and Job Domain is Other. The alert-sending process must
    treat a UNSUBSCRIBE marker as overriding any earlier subscription for
    that email. The consent entry is still sent because Google marks that
    question required and would otherwise reject the marker; the
    UNSUBSCRIBE state value is the controlling instruction.

    Date of birth, height and chest are never included.
  */
  function buildGoogleFormBody(payload) {
    var fields = window.NEWSLETTER_CONFIG.googleForm.fields;
    var body = new URLSearchParams();

    body.append(fields.email, payload.email);

    if (payload.type === "unsubscribe") {
      body.append(fields.alertType, "Both");
      body.append(fields.preferredStates, "UNSUBSCRIBE");
      body.append(fields.jobDomains, "Other");
    } else {
      body.append(fields.alertType, payload.alertType);
      if (payload.preferredStates.length) {
        body.append(fields.preferredStates, payload.preferredStates.join(", "));
      }
      payload.jobDomains.forEach(function (domain) {
        body.append(fields.jobDomains, domain);
      });
      var education = mapEducation(payload.education);
      if (education) body.append(fields.education, education);
      var gender = mapGender(payload.gender);
      if (gender) body.append(fields.gender, gender);
    }

    body.append(fields.consent, CONSENT_TEXT);
    return body;
  }

  function sendPayload(payload) {
    if (!backendReady()) {
      return Promise.reject(new Error("Newsletter backend is not configured."));
    }
    return fetch(window.NEWSLETTER_CONFIG.googleForm.action, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: buildGoogleFormBody(payload).toString()
    });
  }

  function handleSubmit(form, prefix, source) {
    if (form.querySelector('[name="_honey"]').value) return;

    var governmentType = checkedValues(form, prefix + "-government");
    var payload = {
      type: "subscribe",
      email: document.getElementById(prefix + "-email").value.trim(),
      governmentType: governmentType,
      alertType: mapAlertType(governmentType),
      preferredStates: checkedValues(form, prefix + "-states"),
      jobDomains: checkedValues(form, prefix + "-domains"),
      education: document.getElementById(prefix + "-education").value,
      gender: document.getElementById(prefix + "-gender").value,
      consent: document.getElementById(prefix + "-consent").checked,
      source: source
    };

    if (!validate(payload, form, prefix)) return;

    try {
      localStorage.setItem("jobAlertPreferences", JSON.stringify({
        governmentType: payload.governmentType,
        preferredStates: payload.preferredStates,
        jobDomains: payload.jobDomains,
        education: payload.education,
        gender: payload.gender
      }));
    } catch (e) {}

    var button = form.querySelector(".subscribeBtn");
    button.disabled = true;
    button.textContent = "Subscribing...";
    setStatus(form, "Sending your subscription...", "info");

    sendPayload(payload).then(function () {
      setStatus(form,
        "Subscription request submitted for " + payload.email + ". " +
        "Job alerts for " + payload.alertType +
        (payload.preferredStates.length ? " (" + payload.preferredStates.join(", ") + ")" : "") +
        " in " + payload.jobDomains.join(", ") + " will be emailed to you. Please check your inbox and spam folder.",
        "success");
      button.textContent = "Subscribed";
    }).catch(function () {
      setStatus(form, "Subscription could not be completed. Please check your internet and try again. You are not subscribed yet.", "error");
      button.disabled = false;
      button.textContent = "Subscribe for Job Alerts";
    });
  }

  function renderUnsubscribe(container) {
    container.innerHTML =
      '<form class="newsletterForm unsubscribeForm" novalidate>' +
        '<label for="unsub-email">Email address to unsubscribe</label>' +
        '<div class="unsubRow"><input type="email" id="unsub-email" placeholder="you@example.com" autocomplete="email" required>' +
        '<button type="submit" class="ghost unsubBtn">Unsubscribe</button></div>' +
        '<input type="text" name="_honey" class="honeypot" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<p class="formStatus" role="status" aria-live="polite"></p>' +
        '<p class="small">This sends an unsubscribe request for that email address. It is not a new subscription, and future job-alert emails to that address will be stopped.</p>' +
      '</form>';

    var form = container.querySelector("form");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (form.querySelector('[name="_honey"]').value) return;
      var email = document.getElementById("unsub-email").value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setStatus(form, "Please enter a correct email address.", "error");
        return;
      }
      var button = form.querySelector(".unsubBtn");
      button.disabled = true;
      button.textContent = "Sending...";
      sendPayload({ type: "unsubscribe", email: email }).then(function () {
        setStatus(form, "Unsubscribe request submitted for " + email + ". Future job-alert emails to this address will be stopped.", "success");
        button.textContent = "Unsubscribed";
      }).catch(function () {
        setStatus(form, "Unsubscribe could not be completed. Please check your internet and try again.", "error");
        button.disabled = false;
        button.textContent = "Unsubscribe";
      });
    });
  }

  // Exposed for payload-mapping tests; no subscriber data is exposed.
  window.JobAlertsNewsletter = {
    mapAlertType: mapAlertType,
    mapEducation: mapEducation,
    mapGender: mapGender,
    buildGoogleFormBody: buildGoogleFormBody
  };

  document.querySelectorAll("[data-newsletter-form]").forEach(renderForm);
  document.querySelectorAll("[data-newsletter-unsubscribe]").forEach(renderUnsubscribe);
})();
