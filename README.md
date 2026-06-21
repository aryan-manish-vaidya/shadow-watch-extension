# Shadow-Watch 🛑

> **Continuous Authentication & Shadow IT Risk Management Gateway**  
> A lightweight, identity-aware endpoint defense system built to discover unsanctioned applications and continuously verify user identities via behavioral keystroke dynamics.

📌 Project Overview

Traditional perimeter defense models operate on a "one-and-done" authentication framework—once a user passes the initial MFA prompt, their session remains highly trusted. This introduces two catastrophic vulnerabilities into the modern enterprise:
1. **Shadow IT Data Exfiltration:** Employees uploading data to unapproved cloud storage or unsanctioned AI tools.
2. **Session Hijacking:** Attackers utilizing stolen browser cookies to operate inside corporate channels completely unchallenged.

**Shadow-Watch** solves this at the endpoint layer. By combining a **Manifest V3 Chrome Extension** sensor with a **FastAPI backend engine**, it tracks unauthorized domain browsing while silently analyzing micro-temporal **keystroke biometrics** (Dwell & Flight times). If behavioral biometrics deviate from the genuine user's baseline, the session is locked down inline instantly.

🛠️ System Architecture

```text
[ Browser Extension ] ----(JSON Telemetry)----> [ FastAPI Backend ]
     (JavaScript)                                   (Python)
          ^                                            |
          |                                     (Analytics Engine)
          +-------(Block / Allow / Challenge)----------+
