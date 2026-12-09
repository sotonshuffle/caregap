# CareGap

**From outstanding care to a plan that actually gets delivered.**

CareGap is a care-completion engine. It works out why essential care is not happening for a patient, calculates the most practical way to deliver that care using the staff, equipment and services a practice actually has, and tracks every requirement until the result is back and clinically reviewed.

![CareGap landing page](docs/preview.png)

This repository is a working front-end prototype and a rebuilt product brief. All patients, practices and figures are fictional. No clinical logic is implemented and no clinical claims are made.

---

## The problem

Primary care is reasonably good at identifying what care a patient needs. It is much less good at making sure patients who face practical barriers actually receive it.

> "It is recorded as a missed appointment, which looks like a choice."

Non-attendance is often an access failure, not a motivation failure. Existing systems count outstanding tasks. They do not ask whether a realistic route to completion exists.

Three consequences:

1. **Booked is not delivered.** The clinical requirement is only met when the result is back and someone has reviewed it.
2. **Different care needs different resources.** Bloods need phlebotomy. Foot checks need trained competence. Retinal screening needs imaging. Grouping them is an optimisation problem, not a diary problem.
3. **No one owns the barrier.** Without a route and a named owner, a task ages quietly until it becomes another missed appointment.

## What CareGap does

For each outstanding requirement CareGap holds six states:

`Needed → Booked → Attended → Result back → Reviewed → Closed`

Nothing closes on a booking or an attendance. The tracker will not let incomplete care look like completed care.

Around that spine sit three capabilities:

- **Barrier intelligence.** A short check-in turns a free-text answer into structured barriers (mobility, transport, medication access, cost, communication, social support). Every extraction keeps the patient's exact sentence beside it, so anyone can audit the leap from words to data.
- **Care optimisation.** Each requirement is mapped to the competencies, equipment and services it needs, then matched against real availability to find the lowest-burden feasible plan. The engine shows alternatives and, when the better plan is not staffable, it says which competence is missing.
- **Completion accountability.** Every requirement must hold a confirmed route, a named owner, or a documented clinical decision that the care is declined or no longer appropriate. If it holds none, it is flagged as having **no route to care**.

## The planning engine

The engine is the product. It takes five inputs:

| Input | Example |
| --- | --- |
| Clinical requirements | HbA1c, blood pressure, cholesterol, creatinine, urine ACR, foot surveillance, retinal screening, BMI, smoking status, medication review, arthritis review |
| Patient circumstances | 50 m walk limit, no car, prefers mornings |
| Barriers | Mobility, transport, medication access |
| Clinical resources | Phlebotomy, trained foot practitioner, MSK assessment skills, imaging |
| Operational constraints | Available staff, slots, equipment, local services |

It then optimises for minimum patient travel, appropriate clinical competence, no duplicated staff time, patient availability, clinical deadlines under authorised rules, likelihood of completion, and the availability of local services.

**The innovation is not that CareGap finds missed care. It is that CareGap calculates the most practical, clinically appropriate way to deliver it.**

### Worked example: Ray, 68

Type 2 diabetes, hypertension, osteoarthritis. Walks about 50 m. No car. Eleven outstanding requirements: the nine NICE diabetes care processes plus a medication review and an arthritis and mobility review.

| Option | Shape | Patient journeys |
| --- | --- | --- |
| **A. Consolidated home visit** (recommended) | One 45 minute visit covering bloods, blood pressure, foot surveillance and MSK assessment, plus BMI and smoking status. Remote medication review, posted urine kit, accessible retinal screening. | 1 home visit + 1 trip |
| **B. Separate appointments** | Blood test, practice nurse examination, GP mobility assessment, screening. | 4 |
| **C. Competency-split visits** | Shown when no available practitioner holds all four competencies: HCA visit for bloods and blood pressure, nurse visit for foot and MSK. | 2 home visits + 1 trip |

Option A is only proposed because a named practitioner holds phlebotomy, foot surveillance and MSK assessment competencies and has a slot. Remove her from the rota and the engine drops to Option C and explains the constraint:

> "Four clinical activities could be completed in one visit, but no available practitioner holds all the required competencies."

## Three layers, deliberately separated

| Layer | Responsibility | Must never do |
| --- | --- | --- |
| AI interpretation | Understand patient answers, extract barriers, explain a plan | Invent clinical requirements, infer a medicine, decide urgency |
| Rules and optimisation | Enforce clinical and operational constraints, search for a feasible plan | Propose an unstaffable visit or assume a service exists locally |
| Human clinical oversight | Approve, change or reject the plan, own escalation | Be optional |

Every recommendation shows what information was used, what was assumed, which constraints applied, why the option was chosen, and what still needs human approval.

## Safety and governance

- A potentially time-critical symptom ends the check-in and hands the patient to a clinically approved urgent pathway with advice and a named clinician owner. It is not a notification in a routine queue.
- "Water tablets" is not a medicine. Medication is confirmed against the authorised record or by a human before any action, and a practical access barrier is kept distinct from possible clinical deterioration.
- Designed with a clinical safety framework, human approval and an identified pathway towards DCB0129 assurance and safe NHS deployment. Manufacturer and deploying organisation hold distinct responsibilities under DCB0129 and DCB0160. No compliance is claimed that has not been achieved.
- Automatic identification of outstanding requirements requires integration with GP clinical systems, with information governance and local assurance. That is the deployment pathway, not a finished feature.

## How success is measured

Headline: **percentage of previously outstanding clinical requirements reaching documented, clinician-reviewed completion.**

Supporting measures: time to completion, number of patients with no feasible care route (and resolution rate), staff minutes per completed requirement, failed or abandoned delivery attempts, and patient experience.

Scale is expressed per backlog-clearing cycle until the annual flow of new and recurring requirements is established.

## Scope

In: mobility-limited patients with multimorbidity, in primary care.

Out: diagnosis, triage of clinical risk, predicting deterioration, replacing clinical judgement, and serving every barrier for every patient on day one.

## The prototype in this repository

Static site, no build step, no dependencies.

```
index.html          the pitch and the interactive demo
assets/styles.css   design system
assets/app.js       demo state machine, fictional data
```

The demo is five screens in one flow: practice dashboard, patient check-in with auditable barrier extraction, planning engine with alternatives and a workforce constraint toggle, clinician approval with audit trail, and the completion tracker.

Run locally:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Status

Competition prototype. Fictional data. No clinical validation. Every plan requires a named clinician before anything is booked.
