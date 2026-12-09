/* CareGap prototype demo logic
   All data is fictional. No clinical logic is implemented here. */

(function () {
  "use strict";

  var STAGES = ["Needed", "Booked", "Attended", "Result back", "Reviewed", "Closed"];

  var requirements = [
    { id: "hba1c", name: "HbA1c", note: "Diabetes care process 1 of 9", route: "home" },
    { id: "bp", name: "Blood pressure", note: "Diabetes care process 2 of 9", route: "home" },
    { id: "lipids", name: "Cholesterol", note: "Diabetes care process 3 of 9", route: "home" },
    { id: "creat", name: "Serum creatinine / eGFR", note: "Diabetes care process 4 of 9", route: "home" },
    { id: "acr", name: "Urine ACR", note: "Diabetes care process 5 of 9 · specimen instructions from the lab", route: "kit" },
    { id: "foot", name: "Foot surveillance", note: "Diabetes care process 6 of 9 · trained practitioner", route: "home" },
    { id: "retina", name: "Retinal screening", note: "Diabetes care process 7 of 9 · specialist imaging", route: "screen" },
    { id: "bmi", name: "BMI and weight", note: "Diabetes care process 8 of 9", route: "home" },
    { id: "smoke", name: "Smoking status", note: "Diabetes care process 9 of 9", route: "home" },
    { id: "meds", name: "Medication review", note: "Reported stock-out · medicine to be verified", route: "phone" },
    { id: "msk", name: "Arthritis and mobility review", note: "Additional clinical need · MSK assessment skills", route: "home" }
  ];

  var state = {
    played: false,
    redflag: false,
    constrained: false,
    approved: false,
    screeningResolved: false,
    stages: {},
    audit: [],
    practiceNoRoute: 74
  };

  function resetState() {
    state.played = false;
    state.redflag = false;
    state.constrained = false;
    state.approved = false;
    state.screeningResolved = false;
    state.stages = {};
    requirements.forEach(function (r) { state.stages[r.id] = 0; });
    state.audit = [];
    state.practiceNoRoute = 74;
  }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- tabs ---------- */

  function goTab(name) {
    $$(".tab").forEach(function (t) { t.classList.toggle("active", t.dataset.tab === name); });
    $$(".panel").forEach(function (p) { p.classList.toggle("active", p.id === "panel-" + name); });
    var app = $(".app");
    if (app) {
      var top = app.getBoundingClientRect().top + window.pageYOffset - 78;
      if (window.pageYOffset > top + 40 || window.pageYOffset < top - 400) {
        window.scrollTo({ top: top, behavior: "smooth" });
      }
    }
  }

  $$(".tab").forEach(function (t) {
    t.addEventListener("click", function () { goTab(t.dataset.tab); });
  });

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-goto]");
    if (!el || el.disabled) return;
    goTab(el.dataset.goto);
  });

  /* ---------- check-in transcript ---------- */

  var transcript = [
    { role: "me", text: "Suppose so. I've not been great." },
    { role: "bot", text: "Thanks for saying that. A few appointments have been missed. Can you tell me what got in the way?" },
    { role: "me", text: "My knees are too bad to walk to the surgery. I've not got the car any more either." },
    { role: "bot", text: "That's really useful to know, thank you. Is anything else making it hard at the moment?" },
    { role: "me", text: "I've run out of my water tablets. The pharmacy's too far to get to." },
    { role: "sys", text: "3 barriers extracted · flagged for practice review" }
  ];

  var barriers = [
    {
      type: "Mobility",
      cls: "amber",
      text: "Walking limited to roughly 50 m. Cannot reach the surgery or the pharmacy on foot.",
      src: "“My knees are too bad to walk to the surgery.”"
    },
    {
      type: "Transport",
      cls: "",
      text: "No car. No direct bus route. Journey to the surgery needs a lift or paid transport.",
      src: "“I've not got the car any more either.”"
    },
    {
      type: "Medication access",
      cls: "amber",
      text: "Reports running out of a medicine described as “water tablets”. Identity not assumed.",
      src: "“I've run out of my water tablets.”",
      note: "Medicine must be confirmed against the authorised record before any action. A practical barrier, not yet a clinical concern."
    },
    {
      type: "No delivery plan",
      cls: "",
      text: "11 outstanding requirements, no booking, no named owner, no documented clinical decision.",
      src: "Practice record · 3 missed invitations in 14 months"
    }
  ];

  function playCheckin() {
    if (state.played) return;
    state.played = true;
    var box = $("#transcript");
    var i = 0;
    var btn = $("#play-checkin");
    btn.disabled = true;
    btn.textContent = "Playing…";

    function next() {
      if (i >= transcript.length) {
        btn.textContent = "Check-in complete";
        renderBarriers();
        $("#to-plan").disabled = false;
        $("#extract-state").textContent = "4 items · 4 sourced";
        return;
      }
      var m = transcript[i++];
      var div = document.createElement("div");
      div.className = "msg " + m.role;
      div.textContent = m.text;
      box.appendChild(div);
      box.scrollTop = box.scrollHeight;
      setTimeout(next, 900);
    }
    setTimeout(next, 300);
  }

  function renderBarriers() {
    var list = $("#barrier-list");
    list.innerHTML = "";
    barriers.forEach(function (b) {
      var row = document.createElement("div");
      row.className = "barrier";
      var type = document.createElement("div");
      type.className = "type " + b.cls;
      type.textContent = b.type;
      var body = document.createElement("div");
      var p = document.createElement("span");
      p.textContent = b.text;
      body.appendChild(p);
      var src = document.createElement("span");
      src.className = "src";
      src.textContent = b.src;
      body.appendChild(src);
      if (b.note) {
        var n = document.createElement("span");
        n.className = "flag-note";
        n.textContent = b.note;
        body.appendChild(n);
      }
      row.appendChild(type);
      row.appendChild(body);
      list.appendChild(row);
    });
  }

  $("#play-checkin").addEventListener("click", playCheckin);

  $("#redflag-btn").addEventListener("click", function () {
    if (state.redflag) return;
    state.redflag = true;
    var box = $("#transcript");
    [
      { role: "me", text: "Actually, I've had chest pain since Tuesday." },
      { role: "flag", text: "Check-in stopped. Urgent advice shown to Ray. Practice alerted with a named clinician owner at 09:17." }
    ].forEach(function (m) {
      var div = document.createElement("div");
      div.className = "msg " + m.role;
      div.textContent = m.text;
      box.appendChild(div);
    });
    box.scrollTop = box.scrollHeight;
    $("#redflag-panel").style.display = "block";
    this.disabled = true;
    this.textContent = "Red flag pathway shown";
  });

  /* ---------- planning engine ---------- */

  $("#rota").addEventListener("change", function () {
    state.constrained = this.checked;
    $("#opt-a").classList.toggle("dim", state.constrained);
    $("#opt-a").classList.toggle("rec", !state.constrained);
    $("#opt-c").style.display = state.constrained ? "block" : "none";
    $("#opt-c").classList.toggle("rec", state.constrained);
    $("#constraint").classList.toggle("show", state.constrained);
    var badge = $("#opt-a .badge");
    if (badge) {
      badge.textContent = state.constrained ? "Not staffable" : "Recommended";
      badge.className = "badge" + (state.constrained ? " muted" : "");
    }
  });

  /* ---------- approval ---------- */

  function addAudit(time, text, pending) {
    var wrap = $("#audit");
    var d = document.createElement("div");
    d.className = "audit-item" + (pending ? " pending" : "");
    var t = document.createElement("span");
    t.className = "t";
    t.textContent = time;
    d.appendChild(t);
    d.appendChild(document.createTextNode(text));
    wrap.appendChild(d);
  }

  $("#approve-btn").addEventListener("click", function () {
    if (state.approved) return;
    state.approved = true;
    this.disabled = true;
    this.textContent = "Approved";

    requirements.forEach(function (r) {
      state.stages[r.id] = r.id === "retina" ? 0 : 1;
    });

    addAudit("09:41 · Nurse A. Okafor", "Plan approved. Home visit booked Thursday 10:20, medication review call booked, urine kit requested, screening referral sent. All 11 requirements now hold a route and an owner.");
    addAudit("09:41 · Assignment", "Named owner for retinal screening: practice care coordinator. Named clinician for the plan: Dr S. Ahmed.");
    addAudit("Pending · Delivery", "Seven states to close. Approval is not completion.", true);

    $("#to-track").disabled = false;
    $("#approve-note").textContent = "Approved. A route and a named owner now exist for every requirement. Nothing is closed yet.";
    state.practiceNoRoute = 73;
    var mn = $("#m-noroute");
    if (mn) mn.textContent = "73";
    renderTracker();
  });

  $("#modify-btn").addEventListener("click", function () {
    if (state.approved) return;
    addAudit("09:39 · Clinician change", "Requested change: split the foot assessment into a second visit by a podiatrist. Reason recorded. The engine's original proposal is retained for comparison.");
    this.textContent = "Change requested";
    this.disabled = true;
  });

  /* ---------- tracker ---------- */

  function routeLabel(r) {
    if (!state.approved) return "No route";
    if (r.route === "home") return "Home visit · Thu 10:20";
    if (r.route === "phone") return "Phone review · Thu 14:00";
    if (r.route === "kit") return "Kit posted · lab instructions";
    if (r.route === "screen") return state.screeningResolved ? "Accessible site · booked" : "Referral sent · no slot";
    return "No route";
  }

  function renderTracker() {
    var body = $("#track-body");
    if (!body) return;
    body.innerHTML = "";

    requirements.forEach(function (r) {
      var stage = state.stages[r.id];
      var tr = document.createElement("tr");

      var tdName = document.createElement("td");
      tdName.className = "req";
      tdName.textContent = r.name;
      var small = document.createElement("small");
      small.textContent = r.note;
      tdName.appendChild(small);

      var tdRoute = document.createElement("td");
      tdRoute.textContent = routeLabel(r);
      tdRoute.style.color = "var(--ink-3)";
      tdRoute.style.fontSize = ".8rem";

      var tdStages = document.createElement("td");
      var wrap = document.createElement("div");
      wrap.className = "stages";
      for (var i = 0; i < STAGES.length; i++) {
        var dot = document.createElement("i");
        if (i < stage) dot.className = "done";
        else if (i === stage) dot.className = stage === 0 && state.approved && r.id === "retina" ? "blocked" : "now";
        wrap.appendChild(dot);
      }
      var lbl = document.createElement("span");
      lbl.className = "lbl";
      if (stage === 0 && state.approved && r.id === "retina" && !state.screeningResolved) {
        lbl.textContent = "No route to care";
        lbl.classList.add("hot");
      } else {
        lbl.textContent = STAGES[stage];
      }
      wrap.appendChild(lbl);
      tdStages.appendChild(wrap);

      var tdState = document.createElement("td");
      var badge = document.createElement("span");
      badge.className = "status";
      if (stage === 5) { badge.className = "status closed"; badge.textContent = "Closed"; }
      else if (stage === 0 && state.approved && r.id === "retina" && !state.screeningResolved) { badge.className = "status blocked"; badge.textContent = "Needs intervention"; }
      else if (stage === 0) { badge.className = "status blocked"; badge.textContent = "No route"; }
      else { badge.textContent = STAGES[stage]; }
      tdState.appendChild(badge);

      tr.appendChild(tdName);
      tr.appendChild(tdRoute);
      tr.appendChild(tdStages);
      tr.appendChild(tdState);
      body.appendChild(tr);
    });

    var closed = requirements.filter(function (r) { return state.stages[r.id] === 5; }).length;
    var noRoute = requirements.filter(function (r) { return state.stages[r.id] === 0; }).length;
    var homeAttended = requirements.some(function (r) { return r.route === "home" && state.stages[r.id] >= 2; });
    var retinaAttended = state.stages.retina >= 2;
    var journeys = (homeAttended ? 1 : 0) + (retinaAttended ? 1 : 0);

    $("#s-closed").textContent = closed + "/11";
    $("#s-noroute").textContent = noRoute;
    $("#s-journeys").textContent = journeys;
  }

  $("#advance-btn").addEventListener("click", function () {
    if (!state.approved) {
      $("#advance-btn").textContent = "Approve the plan first";
      setTimeout(function () { $("#advance-btn").textContent = "Advance 7 days"; }, 1600);
      return;
    }
    requirements.forEach(function (r) {
      var s = state.stages[r.id];
      if (r.id === "retina" && !state.screeningResolved) return;
      if (s > 0 && s < 5) state.stages[r.id] = s + 1;
    });
    renderTracker();
  });

  $("#resolve-btn").addEventListener("click", function () {
    if (!state.approved) return;
    if (state.screeningResolved) return;
    state.screeningResolved = true;
    state.stages.retina = 1;
    this.disabled = true;
    this.textContent = "Route resolved";
    renderTracker();
  });

  /* ---------- reset ---------- */

  $("#reset-demo").addEventListener("click", function () {
    resetState();
    var box = $("#transcript");
    box.innerHTML =
      '<div class="phone-top"><span>CareGap check-in</span><span>09:12</span></div>' +
      '<div class="msg sys">Ray M. · 68 · diabetes, hypertension, osteoarthritis</div>' +
      '<div class="msg bot">Morning Ray. It\'s the surgery\'s check-in. Three things are still outstanding on your annual review. Is now an okay time?</div>';
    var playBtn = $("#play-checkin");
    playBtn.disabled = false;
    playBtn.textContent = "Play the check-in";
    var rf = $("#redflag-btn");
    rf.disabled = false;
    rf.textContent = "Test a red flag";
    $("#redflag-panel").style.display = "none";
    $("#barrier-list").innerHTML = '<div class="empty-note">Play the check-in to see what the AI extracts, and the exact sentence each item came from.</div>';
    $("#extract-state").textContent = "Waiting";
    $("#to-plan").disabled = true;
    $("#to-track").disabled = true;
    $("#rota").checked = false;
    $("#opt-a").classList.remove("dim");
    $("#opt-a").classList.add("rec");
    $("#opt-c").style.display = "none";
    $("#constraint").classList.remove("show");
    var badge = $("#opt-a .badge");
    if (badge) { badge.textContent = "Recommended"; badge.className = "badge"; }
    var ab = $("#approve-btn");
    ab.disabled = false;
    ab.textContent = "Approve plan";
    var mb = $("#modify-btn");
    mb.disabled = false;
    mb.textContent = "Request a change";
    $("#approve-note").textContent = "Approving does not complete anything. It creates a route, an owner and a booking.";
    $("#audit").innerHTML =
      '<div class="audit-item"><span class="t">09:12 · Check-in</span>Patient reported medication access and mobility barriers. Extracted, not yet verified.</div>' +
      '<div class="audit-item"><span class="t">09:14 · Engine</span>Plan generated from 11 requirements, 5 competencies, 1 available practitioner slot.</div>' +
      '<div class="audit-item pending"><span class="t">Pending · Clinician</span>Approval required. No booking exists yet.</div>';
    var adv = $("#advance-btn");
    adv.disabled = false;
    adv.textContent = "Advance 7 days";
    var res = $("#resolve-btn");
    res.disabled = false;
    res.textContent = "Resolve the screening route";
    var mn = $("#m-noroute");
    if (mn) mn.textContent = "74";
    renderTracker();
    goTab("practice");
  });

  /* ---------- reveal on scroll ---------- */

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    $$(".card, .innovation, .quote-block, .guarantee > div, .layers").forEach(function (el) {
      el.classList.add("reveal");
      io.observe(el);
    });
  }

  resetState();
  renderTracker();
})();
