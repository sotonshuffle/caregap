(function () {
  "use strict";
  var weeks = [
    {
      label: "WEEK 01 / 08", kicker: "WEEK 01 · BASELINE", title: "Getting to know Jordan",
      copy: "Jordan says walking has been uncomfortable for a while, but they are managing day to day. This first conversation establishes a starting point—not a clinical assessment.",
      mobility: [32, "Some difficulty"], mood: [68, "Doing okay"], daily: [24, "Mostly managing"], footer: "Starting point saved for future check-ins"
    },
    {
      label: "WEEK 04 / 08", kicker: "WEEK 04 · FOLLOW-UP", title: "A change worth revisiting",
      copy: "Compared with the first conversation, Jordan describes more difficulty getting around and says they have felt a bit isolated. The check-in asks what has changed and whether any support helped.",
      mobility: [56, "More difficult"], mood: [49, "A little lower"], daily: [43, "Some tasks harder"], footer: "Change in self-report surfaced for human review"
    },
    {
      label: "WEEK 08 / 08", kicker: "WEEK 08 · REVIEW POINT", title: "Connect the dots, then check in",
      copy: "Jordan now mentions pain, feeling alone and trouble collecting medication in the same conversation. Together these reports may be useful context for a care professional—not a clinical conclusion.",
      mobility: [76, "More limited"], mood: [35, "Feeling isolated"], daily: [71, "Access is difficult"], footer: "Possible combined concerns · professional assessment needed"
    }
  ];
  var buttons = Array.prototype.slice.call(document.querySelectorAll(".week-button"));
  function updateWeek(index) {
    var week = weeks[index];
    if (!week) return;
    buttons.forEach(function (button, i) {
      button.classList.toggle("active", i === index);
      button.setAttribute("aria-pressed", i === index ? "true" : "false");
    });
    document.getElementById("week-label").textContent = week.label;
    document.getElementById("snapshot-kicker").textContent = week.kicker;
    document.getElementById("snapshot-title").textContent = week.title;
    document.getElementById("snapshot-copy").textContent = week.copy;
    document.getElementById("snapshot-footer").textContent = week.footer;
    [["mobility", week.mobility], ["mood", week.mood], ["daily", week.daily]].forEach(function (item) {
      document.getElementById("meter-" + item[0]).style.setProperty("--level", item[1][0] + "%");
      document.getElementById("state-" + item[0]).textContent = item[1][1];
    });
  }
  buttons.forEach(function (button) {
    button.addEventListener("click", function () { updateWeek(Number(button.dataset.week)); });
  });

  var copyButton = document.getElementById("copy-pitch");
  if (copyButton && navigator.clipboard) {
    copyButton.addEventListener("click", function () {
      var pitch = "CareGap + WellCall is a care coordination concept for people who can slip between appointments. CareGap helps practices understand practical barriers and plan a more realistic route to outstanding care. WellCall adds continuity through the idea of weekly telephone check-ins that remember what a person has shared and surface potential changes over time. Together, they connect patient-reported context to practical, human-led follow-up—without pretending that a reported signal is a diagnosis. This repository contains a static concept prototype with fictional data, not a live calling or clinical service.";
      navigator.clipboard.writeText(pitch).then(function () {
        document.getElementById("copy-status").textContent = "Short pitch copied.";
      }).catch(function () {
        document.getElementById("copy-status").textContent = "Copy isn’t available in this browser. You can use the pitch text below.";
      });
    });
  } else if (copyButton) {
    copyButton.addEventListener("click", function () {
      document.getElementById("copy-status").textContent = "Copy isn’t available in this browser. You can use the pitch text below.";
    });
  }
})();
