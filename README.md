&#x20;\<div align="center">

# 💜 CARDIA

### Clinical Assessment, Reporting and Diagnostic Intelligent Agent

**An Agentic Multimodal AI System for Continuous Health Monitoring and Emergency Intervention**

\<p>   \<img src="[https://img.shields.io/badge/AI-Agentic%20Intelligence-8B5CF6?style=for-the-badge](https://img.shields.io/badge/AI-Agentic%20Intelligence-8B5CF6?style=for-the-badge)" />   \<img src="[https://img.shields.io/badge/IoT-Embedded%20Healthcare-06B6D4?style=for-the-badge](https://img.shields.io/badge/IoT-Embedded%20Healthcare-06B6D4?style=for-the-badge)" />   \<img src="[https://img.shields.io/badge/Architecture-Hybrid%20%7C%20Offline--Capable-7C3AED?style=for-the-badge](https://img.shields.io/badge/Architecture-Hybrid%20%7C%20Offline--Capable-7C3AED?style=for-the-badge)" />   \<img src="[https://img.shields.io/badge/Domain-Healthcare-EC4899?style=for-the-badge](https://img.shields.io/badge/Domain-Healthcare-EC4899?style=for-the-badge)" /> \</p>

*Bridging intelligent healthcare, real-time sensing, computer vision and autonomous decision support.*

\</div>

---

## 🫀 Overview

**CARDIA (Clinical Assessment, Reporting and Diagnostic Intelligent Agent)** is an AI-powered, multimodal healthcare monitoring platform engineered to provide continuous, non-intrusive patient oversight and intelligent emergency intervention.

Designed to address critical limitations in conventional patient monitoring, CARDIA integrates physiological sensing, vibration-based event detection, computer vision, deterministic medical decision logic and Agentic AI into a unified architecture.

The platform brings together real-time physiological measurements, movement analysis and contextual AI reasoning to support patient monitoring across hospitals, elderly-care facilities and home-care environments.

Unlike conventional single-modality monitoring solutions, CARDIA combines multiple independent detection pipelines with intelligent orchestration, enabling a more comprehensive understanding of patient activity and potential health emergencies.

### ✨ Core Vision

- **Continuous Monitoring:** Integrate physiological, motion and visual sensing into a unified monitoring ecosystem.
- **Intelligent Assessment:** Apply deterministic risk evaluation and contextual AI reasoning to health-related events.
- **Emergency Intervention:** Facilitate automated notifications through multiple communication channels.
- **Privacy-First Intelligence:** Minimize identifiable information exposure through privacy-aware processing and encryption.
- **Offline-Capable Operation:** Support essential monitoring functionality without continuous internet connectivity.

---

## 🎯 The Problem CARDIA Addresses

Continuous patient monitoring remains resource-intensive and difficult to scale, particularly in environments where dedicated human supervision is limited.

Conventional solutions often suffer from:

| Existing limitation                | CARDIA's approach                                     |
| ---------------------------------- | ----------------------------------------------------- |
| Single-modality monitoring         | Multimodal sensing and monitoring                     |
| Continuous manual supervision      | Automated event detection                             |
| Threshold-only alerts              | Deterministic assessment with contextual AI reasoning |
| Missed falls and abnormal movement | Computer vision and vibration-based detection         |
| Delayed emergency communication    | Automated multi-channel notifications                 |
| Privacy concerns                   | Skeletal abstraction, data redaction and encryption   |
| Internet dependency                | Offline-capable local processing                      |

CARDIA is designed to make monitoring more intelligent, responsive, privacy-conscious and scalable.

---

## 🏗️ System Architecture

CARDIA follows a modular, six-layer hybrid patient monitoring architecture.

The architecture separates sensing, edge-level detection, backend decision processing, AI reasoning, emergency orchestration and observability.

### High-Level Architecture

```mermaid
flowchart TB

    A["1. MULTIMODAL SENSING LAYER<br/>MAX30102 · LM393 · Camera"]

    B["2. EDGE DETECTION LAYER<br/>ESP8266 / ESP32<br/>Signal Processing · Event Flags"]

    C["3. BACKEND EVENT & SECURITY LAYER<br/>FastAPI · Deterministic Rules<br/>Privacy · Encryption"]

    D["4. AGENTIC AI REASONING LAYER<br/>Phi-4 Mini · LM Studio<br/>RAG · MCP"]

    E["5. EMERGENCY ORCHESTRATION LAYER<br/>SMS · GSM Calls · Email<br/>External Integrations"]

    F["6. INTERFACE & OBSERVABILITY LAYER<br/>React Dashboard · System Logs<br/>PDF Medical Reports"]

    A --> B
    B --> C
    C --> D
    C --> E
    D --> E
    C --> F
    D --> F
    E --> F

    classDef sensing fill:#172554,stroke:#22D3EE,color:#E0F2FE
    classDef edge fill:#312E81,stroke:#818CF8,color:#EEF2FF
    classDef backend fill:#3B0764,stroke:#A78BFA,color:#F5F3FF
    classDef ai fill:#581C87,stroke:#C084FC,color:#FAF5FF
    classDef emergency fill:#4C1D3D,stroke:#F472B6,color:#FCE7F3
    classDef ui fill:#164E63,stroke:#67E8F9,color:#ECFEFF

    class A sensing
    class B edge
    class C backend
    class D ai
    class E emergency
    class F ui
```

### Architecture Layers

| Layer                          | Primary responsibility                                    |
| ------------------------------ | --------------------------------------------------------- |
| 01 — Multimodal Sensing        | Acquire physiological, vibration and camera inputs        |
| 02 — Edge Detection            | Process signals and generate event flags                  |
| 03 — Backend & Security        | Ingest events, evaluate rules and enforce privacy         |
| 04 — Agentic AI Reasoning      | Generate contextual insights using local LLM, RAG and MCP |
| 05 — Emergency Orchestration   | Trigger emergency communication and external services     |
| 06 — Interface & Observability | Display monitoring insights, logs and PDF reports         |

> **Critical architectural principle:** Time-sensitive emergency alerts are handled through deterministic processing and rule-based logic. Generative AI is not placed in the critical real-time heartbeat alert path.

---

## ❤️ Core Capabilities

### 1. Real-Time Heartbeat & SpO₂ Monitoring

CARDIA integrates the MAX30102 pulse oximetry sensor to acquire physiological signals.

**Capabilities:**

- Continuous heart rate monitoring.
- Blood oxygen saturation (SpO₂) measurement.
- Physiological signal acquisition.
- Deterministic threshold evaluation.
- Temporal windowing and trend deviation analysis.
- Low, medium and high risk classification.

**Technology:** MAX30102 · ESP8266 / ESP32 · I²C · FastAPI

### 2. Seizure-Related Motion Event Detection

CARDIA incorporates an LM393-based vibration detection mechanism to identify abnormal and repetitive movement patterns.

**Detection pipeline:**

1. Continuous vibration and motion signal acquisition.
2. Intensity and duration evaluation.
3. Pattern consistency analysis.
4. Event flag generation.
5. Backend classification and emergency workflow initiation.

**Technology:** LM393 · ESP8266 · Signal Processing · FastAPI

### 3. Privacy-Aware Fall Detection

CARDIA utilizes computer vision and skeletal pose estimation to identify potential fall events without relying on continuous storage of raw video footage.

**Detection pipeline:**

- Camera-based observation.
- MediaPipe skeletal landmark extraction.
- MoveNet pose estimation.
- Keypoint confidence evaluation.
- Temporal landmark stabilization.
- Spatial normalization and geometric feature extraction.
- Posture and torso-angle analysis.
- Fall-event classification.

**Technology:** OpenCV · MediaPipe · MoveNet

### 4. Agentic AI & Clinical Reasoning

CARDIA incorporates a locally executed reasoning model to support contextual health assessment and intelligent care planning.

**Core components:**

| Component                  | Purpose                                                        |
| -------------------------- | -------------------------------------------------------------- |
| Phi-4 Mini                 | Local reasoning and contextual insight generation              |
| LM Studio                  | Local LLM inference runtime                                    |
| RAG                        | Grounding responses in relevant clinical knowledge             |
| Dense Vector Embeddings    | Semantic representation of knowledge                           |
| Semantic Similarity Search | Retrieval of relevant contextual information                   |
| MCP                        | Structured agent-to-tool communication                         |
| Privacy Redaction Layer    | Sanitization of identifiable information before LLM processing |

The AI reasoning layer is designed to work with sanitized, non-identifiable patient context, enabling contextual explanations and care-planning assistance.

### 5. Deterministic Risk Assessment Engine

The backend incorporates a rule-based decision engine for critical physiological and event-processing workflows.

**Key functions:**

- Threshold evaluation.
- Temporal windowing.
- Trend deviation analysis.
- Severity classification.
- Event prioritization.
- Emergency workflow initiation.

This architecture keeps safety-critical event classification separate from probabilistic LLM-generated responses.

### 6. Automated Emergency Communication

CARDIA incorporates multiple communication channels to facilitate timely notifications.

| Integration        | Function                                     |
| ------------------ | -------------------------------------------- |
| GSM Call API       | Automated voice-call alerts                  |
| GSM SMS API        | Emergency text notifications                 |
| Nodemailer         | Email notifications and detailed reports     |
| Hospital Discovery | External hospital discovery through Maps API |

The multi-channel approach is designed to provide alternative notification mechanisms, particularly in environments with limited internet connectivity.

### 7. Healthcare Dashboard & Reporting

CARDIA provides a user-facing monitoring and reporting experience.

**Capabilities:**

- Real-time physiological metric visualization.
- Event and alert monitoring.
- Patient monitoring dashboard.
- Structured medical summaries.
- AI-assisted explanations.
- Longitudinal comparative analysis.
- PDF medical report generation.
- System logging and observability.

**Technology:** React · TypeScript · Tailwind CSS · PDF Reporting · FastAPI

---

## 🧰 Technology Stack

The following technologies form CARDIA's documented technical architecture.

\<table>
\<tr>
\<td width="50%">

### 🖥️ Frontend

\<img src="[https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB](https://img.shields.io/badge/React-20232A?style=flat\&logo=react\&logoColor=61DAFB)" />
\<img src="[https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white](https://img.shields.io/badge/TypeScript-3178C6?style=flat\&logo=typescript\&logoColor=white)" />
\<img src="[https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat\&logo=tailwindcss\&logoColor=white)" />

- React
- TypeScript
- Tailwind CSS
- Responsive monitoring dashboard

\</td> \<td width="50%">

### ⚙️ Backend

\<img src="[https://img.shields.io/badge/Python-3776AB?style=flat&logo=python&logoColor=white](https://img.shields.io/badge/Python-3776AB?style=flat\&logo=python\&logoColor=white)" />
\<img src="[https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white](https://img.shields.io/badge/FastAPI-009688?style=flat\&logo=fastapi\&logoColor=white)" />
\<img src="[https://img.shields.io/badge/OpenAPI-6BA539?style=flat&logo=openapiinitiative&logoColor=white](https://img.shields.io/badge/OpenAPI-6BA539?style=flat\&logo=openapiinitiative\&logoColor=white)" />

- Python
- FastAPI
- REST APIs
- Swagger UI
- OpenAPI Specification

\</td>
\</tr>
\<tr>
\<td width="50%">

### 🧠 AI & Intelligence

\<img src="[https://img.shields.io/badge/Phi--4_Mini-7C3AED?style=flat](https://img.shields.io/badge/Phi--4_Mini-7C3AED?style=flat)" />
\<img src="[https://img.shields.io/badge/LM_Studio-8B5CF6?style=flat](https://img.shields.io/badge/LM_Studio-8B5CF6?style=flat)" />
\<img src="[https://img.shields.io/badge/RAG-9333EA?style=flat](https://img.shields.io/badge/RAG-9333EA?style=flat)" />
\<img src="[https://img.shields.io/badge/MCP-6D28D9?style=flat](https://img.shields.io/badge/MCP-6D28D9?style=flat)" />

- Phi-4 Mini Reasoning LLM
- LM Studio
- Retrieval-Augmented Generation
- Dense Vector Embeddings
- Semantic Similarity Search
- Model Context Protocol

\</td>
\<td width="50%">

### 👁️ Computer Vision

\<img src="[https://img.shields.io/badge/OpenCV-5C3EE8?style=flat&logo=opencv&logoColor=white](https://img.shields.io/badge/OpenCV-5C3EE8?style=flat\&logo=opencv\&logoColor=white)" />
\<img src="[https://img.shields.io/badge/MediaPipe-0097A7?style=flat](https://img.shields.io/badge/MediaPipe-0097A7?style=flat)" />
\<img src="[https://img.shields.io/badge/MoveNet-4285F4?style=flat](https://img.shields.io/badge/MoveNet-4285F4?style=flat)" />

- OpenCV
- MediaPipe
- MoveNet
- Pose Estimation
- Skeletal Landmark Analysis
- Geometric Feature Extraction

\</td>
\</tr>
\<tr>
\<td width="50%">

### 🔌 IoT & Embedded Systems

\<img src="[https://img.shields.io/badge/ESP8266-000000?style=flat](https://img.shields.io/badge/ESP8266-000000?style=flat)" />
\<img src="[https://img.shields.io/badge/ESP32-E7352C?style=flat](https://img.shields.io/badge/ESP32-E7352C?style=flat)" />
\<img src="[https://img.shields.io/badge/IoT-06B6D4?style=flat](https://img.shields.io/badge/IoT-06B6D4?style=flat)" />

- MAX30102 Pulse Oximetry Sensor
- LM393 Vibration Sensor
- ESP8266 NodeMCU
- ESP32
- I²C Communication
- Embedded Signal Processing

\</td>
\<td width="50%">

### 🔐 Security & Privacy

\<img src="[https://img.shields.io/badge/Fernet-334155?style=flat](https://img.shields.io/badge/Fernet-334155?style=flat)" />
\<img src="[https://img.shields.io/badge/Data_Privacy-7C3AED?style=flat](https://img.shields.io/badge/Data_Privacy-7C3AED?style=flat)" />
\<img src="[https://img.shields.io/badge/Encryption-0891B2?style=flat](https://img.shields.io/badge/Encryption-0891B2?style=flat)" />

- Fernet Symmetric Encryption
- Privacy-First LLM Redaction
- Identifiable Data Sanitization
- Secure Data Handling
- Privacy Boundary Enforcement

\</td>
\</tr>
\</table>

### Additional Integrations

- GSM-based voice and SMS communication.
- Nodemailer for email notifications.
- Maps API for hospital discovery.
- PDF medical report generation.
- HTTP/JSON communication between edge devices and backend services.

---

## 📁 Repository Structure

CARDIA is organized as a modular monorepo, with independent components responsible for individual system capabilities.

```text
CARDIA/
│
├── cardia_ai_engine/
│   └── Agentic AI, RAG, reasoning and risk intelligence
│
├── cardia_chatbot/
│   └── Conversational healthcare interface
│
├── cardia_computer_vision/
│   └── OpenCV, MoveNet and MediaPipe pipelines
│
├── cardia_hardware/
│   └── ESP8266, ESP32 and biomedical sensor integration
│
├── cardia_mobile_ui/
│   └── Mobile application interface
│
├── cardia_sim_bridge/
│   └── Device communication and simulation integration
│
├── cardia_web_ui/
│   └── React and TypeScript monitoring dashboard
│
├── docs/
│   └── Architecture and technical documentation
│
├── assets/
│   └── Project images and architecture diagrams
│
├── .github/
│   └── GitHub workflows and repository configuration
│
├── .gitignore
├── .env.example
├── CONTRIBUTING.md
├── SECURITY.md
└── README.md
```

---

## 🔒 Security, Privacy & Reliability

Security and privacy are integrated into CARDIA's architecture rather than treated as optional additions.

| Mechanism                       | Purpose                                                          |
| ------------------------------- | ---------------------------------------------------------------- |
| Fernet Encryption               | Symmetric encryption for stored sensitive data                   |
| LLM Privacy Redaction           | Prevent unnecessary exposure of identifiable patient information |
| Privacy Boundary Enforcement    | Restrict sensitive information crossing system boundaries        |
| Local LLM Inference             | Support localized, offline AI execution                          |
| Deterministic Decision Engine   | Keep critical event assessment independent of LLM availability   |
| Independent Detection Pipelines | Allow monitoring functions to operate autonomously               |

**Privacy principle:** The computer vision pipeline prioritizes skeletal abstraction instead of raw-video storage, while the AI pipeline uses sanitized patient context.

---

## 🌐 Target Applications

CARDIA is designed with the following environments and beneficiaries in mind:

- Hospitals and large healthcare institutions.
- Elderly-care and assisted-living facilities.
- Home-care service providers.
- Patients requiring chronic-condition monitoring.
- Post-operative monitoring environments.
- Healthcare providers in rural and resource-limited regions.

---

## 🚀 Future Enhancements

CARDIA's planned development roadmap includes:

| Enhancement                 | Objective                                              |
| --------------------------- | ------------------------------------------------------ |
| Clinical Validation         | Validate accuracy and efficacy through clinical trials |
| Wearable Miniaturization    | Develop smaller, less intrusive monitoring devices     |
| Blockchain Integration      | Explore tamper-evident healthcare records              |
| EHR Integration             | Integrate with Electronic Health Record systems        |
| Advanced Anomaly Prediction | Leverage long-term trends for proactive intervention   |
| Enhanced Fall Detection     | Explore multi-camera and depth-sensing approaches      |

These are proposed enhancements, not claims of currently implemented functionality.

---

## 👨‍💻 Project Creator

\<div align="center">

### BUILT AND ENGINEERED BY

# **DIVAKAR EJILAN**

**SOLO CREATOR · SYSTEM ARCHITECT · DEVELOPER**

*Conceptualized, designed and developed independently.*

CARDIA represents an individual engineering effort integrating Artificial Intelligence, embedded systems, computer vision, backend engineering and healthcare technology into one unified platform.

\<br/>

\<a href="mailto\:ejilandivakar\@gmail.com">   \<img src="[https://img.shields.io/badge/Email-ejilandivakar%40gmail.com-EA4335?style=for-the-badge&logo=gmail&logoColor=white](https://img.shields.io/badge/Email-ejilandivakar%40gmail.com-EA4335?style=for-the-badge\&logo=gmail\&logoColor=white)" /> \</a>

\<br/>\<br/>

\<a href="[https://www.linkedin.com/in/divakar-ejilan/](https://www.linkedin.com/in/divakar-ejilan/)">   \<img src="[https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge\&logo=linkedin\&logoColor=white)" /> \</a>

\<a href="[https://divakar-ejilan.vercel.app/](https://divakar-ejilan.vercel.app/)">   \<img src="[https://img.shields.io/badge/Portfolio-Explore-8B5CF6?style=for-the-badge&logo=vercel&logoColor=white](https://img.shields.io/badge/Portfolio-Explore-8B5CF6?style=for-the-badge\&logo=vercel\&logoColor=white)" /> \</a>

\</div>

---

## ⚠️ Medical Disclaimer

CARDIA is an engineering and research prototype intended for healthcare monitoring research and technology development.

It is not a certified medical device and has not been established as a clinically validated diagnostic system. Its outputs must not be considered a substitute for professional medical diagnosis, treatment or emergency medical services.

All risk classifications, automated alerts and AI-generated recommendations require appropriate validation and clinical oversight before real-world medical deployment.

---

\<div align="center">

### 💜 Engineering Intelligent Healthcare.

**CARDIA — Clinical Assessment, Reporting and Diagnostic Intelligent Agent**

*Designed with intelligence. Engineered for monitoring. Built with purpose.*

\</div>
