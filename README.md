<div align="center">

# CARDIA

### Clinical Assessment, Reporting and Diagnostic Intelligent Agent

**_Your Every Beat Matters._**

A wearable-enabled, multimodal patient-monitoring and safety platform that connects physiological sensing, movement analysis, computer vision, deterministic risk assessment, local agentic AI reasoning, emergency communication and medical reporting in one system.

**Independently designed and developed by [DIVAKAR EJILAN](https://divakar-ejilan.vercel.app/)**
Solo Creator & System Architect

<br/>

![Python](https://img.shields.io/badge/Python-0B132B?style=for-the-badge&logo=python&logoColor=00E5FF)
![FastAPI](https://img.shields.io/badge/FastAPI-0B132B?style=for-the-badge&logo=fastapi&logoColor=14B8A6)
![React](https://img.shields.io/badge/React-0B132B?style=for-the-badge&logo=react&logoColor=00E5FF)
![TypeScript](https://img.shields.io/badge/TypeScript-0B132B?style=for-the-badge&logo=typescript&logoColor=00E5FF)
![Kotlin](https://img.shields.io/badge/Kotlin-0B132B?style=for-the-badge&logo=kotlin&logoColor=8B5CF6)
![OpenCV](https://img.shields.io/badge/OpenCV-0B132B?style=for-the-badge&logo=opencv&logoColor=14B8A6)
![ESP32](https://img.shields.io/badge/ESP32-0B132B?style=for-the-badge&logo=espressif&logoColor=00E5FF)

**AI** · **IoT** · **Healthcare Technology** · **Computer Vision** · **Embedded Systems**

</div>

---

## Table of Contents

- [Project Overview](#project-overview)
- [The Problem](#the-problem)
- [Core Features](#core-features)
- [System Architecture](#system-architecture)
- [Workflow](#workflow)
- [Technology Stack](#technology-stack)
- [Security and Privacy Architecture](#security-and-privacy-architecture)
- [Project Directory Structure](#project-directory-structure)
- [Installation and Execution](#installation-and-execution)
- [API Documentation](#api-documentation)
- [Hardware Integration](#hardware-integration)
- [Limitations and Future Development](#limitations-and-future-development)
- [Use Cases](#use-cases)
- [Contribution and Ownership](#contribution-and-ownership)
- [Disclaimer](#disclaimer)

---

## Project Overview

**CARDIA** is a wearable-enabled, multimodal patient-monitoring and safety platform. It integrates:

- physiological sensing (heart rate and SpO₂)
- movement analysis (vibration-based event detection)
- computer vision (pose-based fall detection)
- deterministic risk assessment
- local agentic AI reasoning
- emergency communication
- medical reporting

CARDIA is **not** merely a heart-rate monitor, a fall detector, or a chatbot. What distinguishes it is the integration of several monitoring and response capabilities into one connected pipeline, from sensor signal to actionable response.

> **Engineering philosophy:** The deterministic engine handles urgency. The reasoning engine handles context. The application layer turns decisions into actionable workflows.

**CARDIA: Sense. Detect. Assess. Reason. Act.**

---

## The Problem

| Challenge | Why it matters |
|---|---|
| Critical health events can go unnoticed | Patients are not always under direct observation |
| Manual observation has limits | Human attention is intermittent |
| Single-parameter monitoring is incomplete | A heart rate alone does not show a fall, a convulsive movement or prolonged stillness |
| Different events need attention | Falls, unusual movement, prolonged inactivity and sudden vital changes call for timely attention |
| Detection must lead to response | Monitoring is only useful if it connects to meaningful notification and escalation |

---

## Core Features

### At a glance

| # | Capability | Key technologies |
|---|---|---|
| 1 | Continuous Cardiac Monitoring | MAX30102, ESP32 / ESP8266, I²C |
| 2 | Deterministic Risk Assessment | Rule-based engine, LOW / MEDIUM / HIGH |
| 3 | Seizure-Like Event Detection | LM393 vibration sensor |
| 4 | Computer Vision Fall Detection | OpenCV, MediaPipe, MoveNet |
| 5 | Prolonged Inactivity Monitoring | Activity-based detection |
| 6 | Sudden Vital Change Detection | Physiological variation monitoring |
| 7 | Agentic AI Healthcare Intelligence | Phi-4 Mini Reasoning, LM Studio |
| 8 | Retrieval-Augmented Generation | Medical guideline knowledge base |
| 9 | Model Context Protocol | Controlled tool interactions |
| 10 | MeddyBuddy Assistant | Conversational interface |
| 11 | SIMBridge | Kotlin, Android Studio, GSM |
| 12 | Medical Reporting | PDF generation, historical analysis |
| 13 | Security and Privacy | Fernet encryption, identifier redaction |
| 14 | Local AI Processing | Locally hosted LLM |

### 1. Continuous Cardiac Monitoring
- **MAX30102** optical pulse oximetry sensor integrated with **ESP32 / ESP8266** microcontrollers over **I²C**.
- Acquires **heart rate (BPM)** and **peripheral oxygen saturation (SpO₂)**.
- Readings are transmitted to the FastAPI backend, where a monitoring pipeline identifies potentially abnormal values.
- The acquisition layer operates independently of the higher-level AI reasoning pipeline.

### 2. Deterministic Risk Assessment
- A **rule-based detection engine** evaluates measurements and flags threshold-based anomalies.
- Events are categorised as **LOW**, **MEDIUM** or **HIGH** risk.
- Time-sensitive safety evaluation is **separated from LLM inference**, so emergency decisions never depend on generated text.
- A detection-to-response workflow decides between continued **observation**, **notification** and **escalation**.

### 3. Seizure-Like Event Detection
- Uses an **LM393-based vibration sensing module**.
- Detection logic considers **movement intensity, irregularity, frequency characteristics and persistence**.
- Aims to distinguish ordinary physical activity from potentially abnormal movement patterns.

> **Important:** This feature detects *seizure-like movement events*. It is **not** a clinical seizure diagnosis and requires further validation.

### 4. Computer Vision-Based Fall Detection
- Built with **OpenCV**, **MediaPipe** and **MoveNet**.
- Human pose estimation extracts **skeletal landmarks** to represent posture.
- Analyses **body orientation, torso inclination, landmark positions and posture transitions**.
- Relies on **posture-collapse analysis** rather than generic motion detection alone.

### 5. Prolonged Inactivity Monitoring
- Detects extended periods of inactivity.
- Surfaces potential attention-required conditions to the risk pipeline.

### 6. Sudden Vital Change Detection
- Monitors variation in physiological parameters.
- Flags potentially concerning changes in vital readings for risk classification.

### 7. Agentic AI Healthcare Intelligence
- **Phi-4 Mini Reasoning** hosted locally through **LM Studio**.
- The backend connects to the local inference interface to analyse patient context and detected events.
- Generates explanations, healthcare insights and care-related guidance.

### 8. Retrieval-Augmented Generation (RAG)
- Indexed **medical-guideline knowledge base**.
- Retrieved reference context is supplied to the LLM alongside patient-related information.
- Grounds responses and reduces reliance on the model's internal knowledge alone.

### 9. Model Context Protocol (MCP)
- Connects AI reasoning workflows to **controlled application tools**.
- Keeps language-model reasoning separate from the execution of application-level actions.
- Lets the AI workflow operate as part of a broader healthcare application rather than as an isolated chatbot.

### 10. MeddyBuddy Healthcare Assistant
- Conversational interaction layer for the platform.
- Connects to monitoring information and AI-generated insights.
- Supports workflows such as emergency notifications, communication, appointment-related requests and nearby-hospital discovery.

### 11. SIMBridge Emergency Communication
- Android communication bridge built with **Kotlin** and **Android Studio**.
- Exposes **SMS transmission** and **phone-call initiation** through API endpoints over the device's **GSM** connectivity.
- Communication execution is separated from monitoring and AI reasoning.

### 12. Medical Reporting
- **PDF report generation**.
- Combines historical monitoring data with AI-assisted analysis.
- Supports historical record management and **comparison of reports across days** to reveal changes and trends.

### 13. Security and Privacy
- **Fernet symmetric encryption** for stored patient records.
- **Patient identifier redaction** before context reaches the LLM.
- Privacy-aware context preparation. See [Security and Privacy Architecture](#security-and-privacy-architecture).

### 14. Local AI Processing
- The LLM is **hosted locally** via LM Studio, reducing dependence on cloud-hosted AI inference.

> **Local AI is not the same as fully offline operation.** LLM inference stays on local infrastructure, but GSM communication, mapping and other external services may still need network connectivity.

---

## System Architecture

```mermaid
flowchart TB
    subgraph L1["Layer 1: Data Acquisition"]
        MAX["MAX30102<br/>Heart Rate + SpO₂"]
        ESP["ESP32 / ESP8266<br/>I²C acquisition"]
        LM393["LM393<br/>Vibration sensor"]
        CAM["Camera"]
        MAX -->|I²C| ESP
    end

    subgraph L2["Layer 2: Processing and Detection"]
        VIS["OpenCV / MediaPipe / MoveNet<br/>Pose estimation"]
        PRE["Acquisition and preprocessing"]
        DET["Deterministic event detection<br/>vitals, vibration, fall, inactivity"]
        RISK["Risk classification<br/>LOW / MEDIUM / HIGH"]
    end

    subgraph L3["Layer 3: Backend"]
        API["FastAPI backend"]
    end

    subgraph L4["Layer 4: Intelligence and Orchestration"]
        PRIV["Privacy preprocessing<br/>identifier redaction"]
        LLM["Phi-4 Mini Reasoning<br/>LM Studio, gateway-class compute"]
        RAG["RAG<br/>medical guideline retrieval"]
        MCP["MCP tool integration"]
    end

    subgraph L5["Layer 5: Application and Response"]
        MB["MeddyBuddy"]
        UI["React + TypeScript dashboard"]
        SIM["SIMBridge Android app<br/>Kotlin"]
        GSM["GSM SMS / phone calls"]
        REP["PDF reports + historical analysis"]
    end

    ESP -->|readings| PRE
    LM393 --> ESP
    CAM --> VIS
    VIS --> PRE
    PRE --> API
    API --> DET
    DET --> RISK
    RISK -->|HIGH risk: escalate directly| SIM
    RISK --> PRIV
    PRIV --> LLM
    RAG <--> LLM
    LLM <--> MCP
    MCP --> MB
    MCP --> SIM
    MB --> UI
    SIM --> GSM
    API --> UI
    API --> REP

    classDef emergency fill:#3b0d0d,stroke:#ef4444,color:#fff
    class SIM,GSM emergency
```

**Key architectural points**

- **Deterministic safety is separate from generative AI.** Risk classification does not wait for the LLM.
- **Local LLM inference runs on gateway-class computing infrastructure** through LM Studio. The ESP32 / ESP8266 microcontrollers only handle sensor acquisition and **do not** run Phi-4 Mini.
- **The backend orchestrates** between monitoring, patient context and AI inference.

<details>
<summary><b>Architectural design principles</b></summary>

1. **Separation of Concerns:** acquisition, detection, AI reasoning and communication are distinct layers.
2. **Deterministic Safety:** time-sensitive risk classification uses predefined rules.
3. **Multimodal Monitoring:** physiological, vibration and visual signals together form a broader safety picture.
4. **Local Intelligence:** AI inference is hosted locally.
5. **Privacy by Design:** identifiers are redacted before reaching the LLM; stored records are encrypted.
6. **Modular Integration:** hardware, backend, AI, vision and communication parts connect through defined interfaces and APIs.

</details>

<!-- Optional: export the diagram and add it here
![CARDIA architecture](assets/cardia-architecture.png)
-->

---

## Workflow

```mermaid
flowchart TD
    A["1. Acquire physiological and activity data"] --> B["2. Process sensor and camera inputs"]
    B --> C["3. Run detection modules<br/>vitals, vibration, pose, inactivity"]
    C --> D{"4. Potentially abnormal event?"}
    D -- No --> S["11. Store data"]
    D -- Yes --> E["5. Deterministic risk classification<br/>LOW / MEDIUM / HIGH"]

    E --> N["10. Notify or escalate<br/>via SIMBridge: SMS / call"]

    E --> F["6. Prepare privacy-aware patient context"]
    F --> G["7. Invoke local AI reasoning<br/>Phi-4 Mini via LM Studio"]
    H["8. RAG: retrieve medical guideline context"] --> G
    G --> I["9. Orchestrate supported actions via MCP"]
    I --> N
    N --> S
    I --> S
    S --> R["11. Generate reports<br/>PDF + historical comparison"]

    classDef emergency fill:#3b0d0d,stroke:#ef4444,color:#fff
    class N emergency
```

> **Emergency risk classification does not wait for LLM inference.** Classification and escalation run on deterministic rules. AI reasoning adds context, explanations and guidance alongside them.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Programming Languages | Python, TypeScript, JavaScript, Kotlin |
| Frontend | React, Tailwind CSS |
| Backend | FastAPI |
| Embedded Systems | ESP32, ESP8266 |
| Sensors | MAX30102, LM393 |
| Communication | I²C, GSM |
| Computer Vision | OpenCV, MediaPipe, MoveNet |
| AI Model | Phi-4 Mini Reasoning |
| Local Inference | LM Studio |
| AI Architecture | Agentic AI, RAG, MCP |
| Android | Kotlin, Android Studio |
| Security | Fernet Encryption |
| Reporting | PDF Generation |

---

## Security and Privacy Architecture

- **Fernet symmetric encryption** protects stored patient information, with dedicated encryption/decryption utilities for protected JSON-based records.
- **Environment-based key configuration** via `CARDIA_FERNET_KEY`.
- **Identifier redaction** removes direct patient identifiers before relevant context is passed to the LLM.
- **Backend-managed decryption:** the backend handles decryption and privacy preprocessing.
- **Separation of concerns:** data security and AI reasoning are distinct layers.

```mermaid
flowchart LR
    A["Encrypted Storage<br/>Fernet"] --> B["Backend Decryption"]
    B --> C["Identifier Redaction"]
    C --> D["Local LLM Context"]
    D --> E["AI-Generated Insights"]
```

> **The LLM never decrypts patient records.** Decryption happens only in the backend, and only redacted context is passed to the model.

Never commit real keys, credentials or patient data. Configure the key through an environment variable:

```bash
export CARDIA_FERNET_KEY="<your-fernet-key>"   # placeholder: never commit a real key
```

---

## Project Directory Structure

<!--
TODO: Paste the output of `tree -L 2 -I "node_modules|__pycache__|.git"`
from the repository root here, in a ```text block.
-->

*To be added from the actual repository layout.*

---

## Installation and Execution

> Exact commands, versions, ports and filenames should be copied from the repository. Placeholders below mark what needs to be filled in.

### Prerequisites

- Python (version per repository requirements)
- Node.js and a package manager (for the React + TypeScript dashboard)
- [LM Studio](https://lmstudio.ai/) with the Phi-4 Mini Reasoning model loaded
- Android Studio (for SIMBridge, if used)
- ESP32 / ESP8266 board with MAX30102 and LM393 modules
- A camera (for fall detection)

### Setup outline

<details>
<summary><b>Backend (FastAPI)</b></summary>

```bash
# TODO: add verified commands
# python -m venv <env-name>
# <activate environment>
# pip install -r <requirements-file>
# <start command>
```

</details>

<details>
<summary><b>Frontend (React + TypeScript)</b></summary>

```bash
# TODO: add verified commands
# npm install
# <start command>
```

</details>

<details>
<summary><b>Environment variables</b></summary>

| Variable | Purpose |
|---|---|
| `CARDIA_FERNET_KEY` | Fernet key used to encrypt and decrypt stored patient records |

*Add any further variables from the project's configuration.*

</details>

<details>
<summary><b>Local LLM (LM Studio)</b></summary>

1. Install LM Studio.
2. Download and load **Phi-4 Mini Reasoning**.
3. Start the local inference server and point the backend configuration at it.

*Add the exact server address and configuration variable from the repository.*

</details>

<details>
<summary><b>Hardware and SIMBridge</b></summary>

- Connect the MAX30102 to the ESP32 / ESP8266 over I²C. *(Wiring details to be documented from your build.)*
- Connect the LM393 vibration module and configure the microcontroller to send readings to the backend.
- Open the SIMBridge project in Android Studio, build and install it on an Android device with an active SIM, and configure it to communicate with the backend.

</details>

---

## API Documentation

CARDIA's backend is built on FastAPI, which provides interactive API documentation through **Swagger UI** when the server is running. Refer to the running instance for the complete list of endpoints, parameters and example requests and responses.

<!-- TODO: add a verified endpoint table:
| Method | Endpoint | Purpose |
|---|---|---|
-->

---

## Hardware Integration

| Component | Purpose | Processing responsibility |
|---|---|---|
| **MAX30102** | Optical pulse oximetry: heart rate (BPM) and SpO₂ | Raw acquisition via I²C on the microcontroller |
| **ESP32 / ESP8266** | Sensor interface and transmission | Reads sensors and sends data to the FastAPI backend |
| **LM393 vibration module** | Detects unusual physical movement | Signal feeds movement-event detection logic |
| **Camera** | Visual patient observation | Frames processed by OpenCV, MediaPipe and MoveNet for pose-based fall detection |
| **Gateway computer** | Backend and local LLM host | FastAPI, detection, risk assessment, privacy preprocessing and LM Studio inference |
| **Android device (SIMBridge)** | GSM communication | Sends SMS and initiates calls on request from the backend |

```mermaid
flowchart LR
    MAX["MAX30102"] -->|I²C| ESP["ESP32 / ESP8266"]
    LM["LM393"] --> ESP
    ESP -->|data| BE["FastAPI backend<br/>(gateway computer)"]
    CAM["Camera"] --> BE
    BE --> AND["SIMBridge<br/>(Android)"]
```

---

## Limitations and Future Development

### Current limitations

- CARDIA is an **engineering prototype**, not a certified medical device.
- Event detection **does not replace clinical diagnosis**.
- Seizure-like event detection **requires further validation**.
- Sensor accuracy depends on **placement and measurement conditions**.
- Camera-based fall detection depends on **visibility and environmental conditions**.
- Some communication and external-service integrations **require network connectivity**.
- Local AI inference requires **suitable gateway hardware**.

### Possible future development

*These are directions, not implemented features.*

- Clinical validation
- Sensor fusion improvements
- Better event-classification models
- Expanded medical guideline knowledge base
- Improved wearable miniaturisation
- Further interoperability with healthcare systems

---

## Use Cases

*Potential applications. None of these represent validated clinical deployments.*

| Setting | Potential role |
|---|---|
| Elderly-care monitoring | Awareness of falls, inactivity and vital changes |
| Home healthcare | Remote visibility for caregivers |
| Hospital patient observation | Supplementary monitoring |
| Remote patient-safety monitoring | Event notification and reporting |
| Assisted-living environments | Multi-signal safety monitoring |

---

## Contribution and Ownership

<div align="center">

### CARDIA was independently designed and developed by

# DIVAKAR EJILAN

**Solo Creator & System Architect**

Sri Manakula Vinayagar Engineering College (SMVEC), Puducherry

📧 [ejilandivakar@gmail.com](mailto:ejilandivakar@gmail.com)

</div>

The project brings together **embedded systems, backend engineering, computer vision, AI orchestration, privacy engineering and healthcare-oriented application design**, all designed, architected and implemented by a single creator.

---

## Disclaimer

> **CARDIA is an experimental healthcare technology prototype intended for engineering and research purposes. It is not a substitute for professional medical advice, clinical diagnosis, or emergency medical services. Its outputs must not be used as the sole basis for medical decisions.**

---

<div align="center">

*Healthcare monitoring should not stop when human attention is unavailable. CARDIA aims to connect continuous sensing, intelligent detection, contextual reasoning, and timely response into one integrated patient-safety platform.*

<br/>

**CARDIA — Your Every Beat Matters.**

</div>
