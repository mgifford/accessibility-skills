/* Maplewood Community Garden — theme switching, sample event data rendering,
   and client-side contact form behaviour. Plain JavaScript, no dependencies. */
(function () {
  "use strict";

  /* ---------------------------------------------------------------------
     Theme switching
     --------------------------------------------------------------------- */

  var STORAGE_KEY = "maplewood-theme";
  var root = document.documentElement;
  var themeToggle = document.getElementById("theme-toggle");
  var systemPreference = window.matchMedia("(prefers-color-scheme: dark)");
  var userHasChosen = false;

  function readStoredTheme() {
    try {
      var value = window.localStorage.getItem(STORAGE_KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch (error) {
      return null;
    }
  }

  function currentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    root.style.colorScheme = theme;
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    }
  }

  function storeTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      /* Storage can be unavailable (for example in private mode). The
         theme still changes for this visit, it just is not remembered. */
    }
  }

  var storedTheme = readStoredTheme();
  if (storedTheme) {
    userHasChosen = true;
    setTheme(storedTheme);
  } else {
    setTheme(systemPreference.matches ? "dark" : "light");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var nextTheme = currentTheme() === "dark" ? "light" : "dark";
      userHasChosen = true;
      storeTheme(nextTheme);
      setTheme(nextTheme);
    });
  }

  function handleSystemThemeChange(event) {
    if (!userHasChosen) {
      setTheme(event.matches ? "dark" : "light");
    }
  }

  if (typeof systemPreference.addEventListener === "function") {
    systemPreference.addEventListener("change", handleSystemThemeChange);
  } else if (typeof systemPreference.addListener === "function") {
    systemPreference.addListener(handleSystemThemeChange);
  }

  /* Keep multiple open tabs in sync when the theme is changed elsewhere. */
  window.addEventListener("storage", function (event) {
    if (event.key !== STORAGE_KEY) {
      return;
    }
    var theme = event.newValue;
    if (theme === "light" || theme === "dark") {
      userHasChosen = true;
      setTheme(theme);
    }
  });

  /* ---------------------------------------------------------------------
     Upcoming events rendered from local sample data
     --------------------------------------------------------------------- */

  function formatEventDate(event) {
    var start = new Date(event.date + "T" + (event.time || "12:00") + ":00");
    var dateFormatter = new Intl.DateTimeFormat("en-CA", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    });
    var timeFormatter = new Intl.DateTimeFormat("en-CA", {
      hour: "numeric",
      minute: "2-digit"
    });

    var text = dateFormatter.format(start);
    if (event.time) {
      var end = event.endTime
        ? " to " + timeFormatter.format(new Date(event.date + "T" + event.endTime + ":00"))
        : "";
      text += " · " + timeFormatter.format(start) + end;
    }
    return text;
  }

  function renderEvents() {
    var list = document.querySelector("[data-events]");
    var data = window.SITE_DATA;
    if (!list || !data || !Array.isArray(data.events)) {
      return;
    }

    list.textContent = "";

    data.events.forEach(function (event) {
      var item = document.createElement("li");
      var card = document.createElement("article");
      card.className = "card";

      var date = document.createElement("time");
      date.className = "event-date";
      date.setAttribute("datetime", event.date + (event.time ? "T" + event.time : ""));
      date.textContent = formatEventDate(event);
      card.appendChild(date);

      var title = document.createElement("h3");
      title.className = "card__title";
      title.textContent = event.title;
      card.appendChild(title);

      if (event.location) {
        var location = document.createElement("p");
        location.className = "card__meta";
        location.textContent = event.location;
        card.appendChild(location);
      }

      if (event.description) {
        var description = document.createElement("p");
        description.textContent = event.description;
        card.appendChild(description);
      }

      item.appendChild(card);
      list.appendChild(item);
    });
  }

  renderEvents();

  /* ---------------------------------------------------------------------
     Contact form validation and status messages
     --------------------------------------------------------------------- */

  function initContactForm() {
    var form = document.getElementById("contact-form");
    if (!form) {
      return;
    }

    /* Use the custom, accessible validation when JavaScript is available.
       Without JavaScript the browser's built-in validation still applies. */
    form.noValidate = true;

    var status = document.getElementById("form-status");
    var fields = {
      name: document.getElementById("name"),
      email: document.getElementById("email"),
      topic: document.getElementById("topic"),
      message: document.getElementById("message")
    };

    var validators = {
      name: function () {
        return fields.name.value.trim().length >= 2
          ? ""
          : "Enter your name (at least 2 characters).";
      },
      email: function () {
        var value = fields.email.value.trim();
        if (!value) {
          return "Enter your email address.";
        }
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
          ? ""
          : "Enter an email address like name@example.com.";
      },
      topic: function () {
        return fields.topic.value ? "" : "Choose a topic.";
      },
      message: function () {
        return fields.message.value.trim().length >= 10
          ? ""
          : "Enter a message of at least 10 characters.";
      }
    };

    function errorElement(field) {
      return document.getElementById(field.id + "-error");
    }

    function setFieldError(field, message) {
      var output = errorElement(field);
      if (output) {
        output.textContent = message;
      }
      if (message) {
        field.setAttribute("aria-invalid", "true");
      } else {
        field.removeAttribute("aria-invalid");
      }
    }

    function clearStatus() {
      status.textContent = "";
      status.className = "status form-status";
    }

    function invalidFields() {
      return Object.keys(fields).filter(function (key) {
        return fields[key].getAttribute("aria-invalid") === "true";
      });
    }

    function showErrorSummary() {
      var count = invalidFields().length;
      if (!count) {
        clearStatus();
        return;
      }
      status.className = "status status--error form-status";
      status.textContent =
        "Please fix " + count + (count === 1 ? " field" : " fields") + " below.";
    }

    function validateField(key) {
      var message = validators[key]();
      setFieldError(fields[key], message);
      return message;
    }

    Object.keys(fields).forEach(function (key) {
      var field = fields[key];
      function revalidateOnEdit() {
        if (field.getAttribute("aria-invalid") === "true" || status.className.indexOf("status--error") !== -1) {
          validateField(key);
          showErrorSummary();
        }
      }
      field.addEventListener("input", revalidateOnEdit);
      field.addEventListener("change", revalidateOnEdit);
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearStatus();

      var firstInvalid = null;
      Object.keys(fields).forEach(function (key) {
        var message = validateField(key);
        if (message && !firstInvalid) {
          firstInvalid = fields[key];
        }
      });

      if (firstInvalid) {
        showErrorSummary();
        firstInvalid.focus();
        return;
      }

      var recipient = (window.SITE_DATA && window.SITE_DATA.organization && window.SITE_DATA.organization.email) || "hello@maplewoodgarden.example";
      var name = fields.name.value.trim();

      status.className = "status status--success form-status";
      status.textContent =
        "Thanks, " + name + ". Your message is ready. This offline demo does not send email, " +
        "so nothing has been sent. Please write to " + recipient + " if you need a reply.";

      form.reset();
      Object.keys(fields).forEach(function (key) {
        setFieldError(fields[key], "");
      });
    });
  }

  initContactForm();
})();
