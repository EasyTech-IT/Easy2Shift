(function () {
  "use strict";

  const storageKey = "easy2shift-cookie-choice-v1";
  let choice = null;
  let adsLoaded = false;
  let panel;
  let opener;
  let message;

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "accepted" || saved === "rejected") choice = saved;
  } catch (error) {
    console.error("Cookie-Einstellung konnte nicht gelesen werden.", error);
  }

  window.easy2shiftAdsConsent = false;

  function enableAds() {
    window.easy2shiftAdsConsent = true;
    if (adsLoaded) {
      window.gtag("consent", "update", {
        ad_storage: "granted",
        ad_user_data: "granted",
        ad_personalization: "granted",
      });
      return;
    }
    adsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", "AW-18519087172");
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=AW-18519087172";
    script.onerror = function () {
      console.error("Google Ads konnte nicht geladen werden.");
    };
    document.head.appendChild(script);
  }

  function disableAds() {
    window.easy2shiftAdsConsent = false;
    if (adsLoaded && typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
        analytics_storage: "denied",
      });
    }
  }

  if (choice === "accepted") enableAds();

  function showPanel() {
    panel.hidden = false;
    opener.hidden = true;
    message.textContent = "";
    panel.querySelector("h2").focus();
  }

  function hidePanel() {
    panel.hidden = true;
    opener.hidden = false;
    opener.focus();
  }

  function saveChoice(nextChoice) {
    if (nextChoice === "rejected") disableAds();
    try {
      localStorage.setItem(storageKey, nextChoice);
    } catch (error) {
      console.error("Cookie-Einstellung konnte nicht gespeichert werden.", error);
      message.textContent =
        "Ihre Auswahl konnte nicht gespeichert werden. Bitte erlauben Sie Website-Daten in Ihrem Browser. Bereits gespeicherte Website-Daten können Sie dort löschen.";
      return;
    }
    choice = nextChoice;
    if (choice === "accepted") {
      enableAds();
      hidePanel();
    } else if (adsLoaded) {
      window.location.reload();
    } else {
      hidePanel();
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    const container = document.createElement("div");
    container.innerHTML = `
      <button class="cookie-open" type="button" aria-controls="cookie-panel" hidden>Cookie-Einstellungen</button>
      <section class="cookie-panel" id="cookie-panel" role="region" aria-labelledby="cookie-title" hidden>
        <h2 id="cookie-title" tabindex="-1">Ihre Cookie-Einstellungen</h2>
        <p>Wir speichern Ihre Auswahl im Browser. Mit Ihrer Zustimmung verwenden wir Google Ads, um den Erfolg unserer Werbung und Kontaktanfragen zu messen. Dabei können Daten an Google und in die USA übertragen werden.</p>
        <p>Sie können Ihre Entscheidung jederzeit über „Cookie-Einstellungen“ ändern. Weitere Informationen finden Sie in der <a href="datenschutz.html">Datenschutzerklärung</a> und im <a href="impressum.html">Impressum</a>.</p>
        <div class="cookie-actions">
          <button type="button" data-choice="rejected">Nur notwendige</button>
          <button type="button" data-choice="accepted">Google Ads akzeptieren</button>
        </div>
        <p class="cookie-error" role="alert"></p>
      </section>`;
    document.body.appendChild(container);
    panel = container.querySelector(".cookie-panel");
    opener = container.querySelector(".cookie-open");
    message = container.querySelector(".cookie-error");
    opener.addEventListener("click", showPanel);
    container.querySelectorAll("[data-choice]").forEach(function (button) {
      button.addEventListener("click", function () {
        saveChoice(button.dataset.choice);
      });
    });
    if (choice === null) {
      panel.hidden = false;
    } else {
      opener.hidden = false;
    }
  });

  window.addEventListener("storage", function (event) {
    if (event.key !== storageKey && event.key !== null) return;
    const nextChoice = event.newValue;
    if (nextChoice === "accepted") {
      choice = nextChoice;
      enableAds();
      if (panel) {
        panel.hidden = true;
        opener.hidden = false;
      }
    } else {
      disableAds();
      if (adsLoaded) {
        window.location.reload();
      } else {
        choice = nextChoice === "rejected" ? nextChoice : null;
        if (panel) {
          panel.hidden = choice !== null;
          opener.hidden = choice === null;
        }
      }
    }
  });
})();
