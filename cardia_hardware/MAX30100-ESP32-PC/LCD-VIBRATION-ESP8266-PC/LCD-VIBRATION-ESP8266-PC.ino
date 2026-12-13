#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <ESP8266mDNS.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

/************ WIFI ************/
const char* ssid     = "Diva";
const char* password = "12345678";

/************ MDNS ************/
const char* mdnsHostname = "cardia";

/************ SERVER ************/
ESP8266WebServer server(80);

/************ PIN CONFIG ************/
#define SDA_PIN D2
#define SCL_PIN D1
#define VIB_PIN D5
#define BUZZER_PIN D6
#define FLASH_PIN D3   // Flash button GPIO0

/************ LCD ************/
LiquidCrystal_I2C lcd(0x27, 16, 2);

/************ SEIZURE VARIABLES ************/
volatile int vibrationHits = 0;
unsigned long windowStartTime = 0;
unsigned long lastAlertTime   = 0;
unsigned long seizureStartTime = 0;

#define WINDOW_DURATION   6000UL
#define SEIZURE_THRESHOLD 20
#define ALERT_COOLDOWN    25000UL
#define SUPPRESSION_DURATION 10000UL

bool seizureDetected = false;
bool seizureSuppressed = false;
int  lastVibrationHits = 0;

/************ HEART METRICS ************/
int bpm         = 75;
int spo2        = 98;
int respiration = 16;

/************ API VARIABLES ************/
String deviceId = "ESP32_SEIZURE_001";
String eventType = "normal_activity";
String severity = "low";
bool actionRequired = false;

/************ BUZZER STATE ************/
bool buzzerActive = false;

/************ FLASH BUTTON STATE ************/
bool lastFlashState = HIGH;
unsigned long lastDebounceTime = 0;
const unsigned long debounceDelay = 200;

/************ ISR ************/
void ICACHE_RAM_ATTR vibrationISR() {
  vibrationHits++;
}

/************ BUZZER CONTROL ************/
void updateBuzzer() {
  digitalWrite(BUZZER_PIN, buzzerActive ? HIGH : LOW);
}

/************ REST HELPERS ************/
void sendCORSHeaders() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type");
  server.sendHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  server.sendHeader("Pragma", "no-cache");
  server.sendHeader("Expires", "-1");
}

void handleOptions() {
  sendCORSHeaders();
  server.send(204);
}

/************ STATUS API ************/
void handleStatusAPI() {
  updateStatus();

  sendCORSHeaders();
  server.sendHeader("Content-Type", "application/json");

  String json = "{";
  json += "\"device_id\":\"" + deviceId + "\",";
  json += "\"event\":\"" + eventType + "\",";
  json += "\"vibration_hits\":" + String(lastVibrationHits) + ",";
  json += "\"severity\":\"" + severity + "\",";
  json += "\"action_required\":" + String(actionRequired ? "true" : "false") + ",";
  json += "\"timestamp_sec\":" + String(millis() / 1000);
  json += "}";

  server.send(200, "application/json", json);
}

/************ BUZZER API ************/
void handleBuzzerAPI() {
  sendCORSHeaders();

  String action = server.arg("action");

  if (action == "start") {
    buzzerActive = true;
  } 
  else if (action == "stop") {
    buzzerActive = false;
  }

  updateBuzzer();

  String json = "{";
  json += "\"device_id\":\"" + deviceId + "\",";
  json += "\"buzzer_state\":\"" + String(buzzerActive ? "on" : "off") + "\",";
  json += "\"timestamp_sec\":" + String(millis() / 1000);
  json += "}";

  server.send(200, "application/json", json);
}

/************ ROOT ************/
void handleRoot() {
  sendCORSHeaders();

  String html = "<!DOCTYPE html><html><head><title>Cardia</title></head><body>";
  html += "<h1>Cardia Seizure Monitor</h1>";
  html += "<p>Status API: /seizure_api/status</p>";
  html += "<p>Buzzer Start: /seizure_api/buzzer?action=start</p>";
  html += "<p>Buzzer Stop: /seizure_api/buzzer?action=stop</p>";
  html += "</body></html>";

  server.send(200, "text/html", html);
}

void handleNotFound() {
  sendCORSHeaders();
  server.send(404, "application/json",
  "{\"error\":\"Endpoint not found\"}");
}

/************ SETUP ************/
void setup() {
  Serial.begin(115200);

  pinMode(VIB_PIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(VIB_PIN), vibrationISR, FALLING);

  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);

  pinMode(FLASH_PIN, INPUT_PULLUP);   // Flash button init

  Wire.begin(SDA_PIN, SCL_PIN);
  lcd.init();
  lcd.backlight();

  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
  }

  MDNS.begin(mdnsHostname);
  MDNS.addService("http", "tcp", 80);

  windowStartTime = millis();

  server.on("/seizure_api/status", HTTP_GET, handleStatusAPI);
  server.on("/seizure_api/status", HTTP_OPTIONS, handleOptions);

  server.on("/seizure_api/buzzer", HTTP_GET, handleBuzzerAPI);
  server.on("/seizure_api/buzzer", HTTP_OPTIONS, handleOptions);

  server.on("/", HTTP_GET, handleRoot);
  server.onNotFound(handleNotFound);

  server.begin();
}

/************ LOOP ************/
void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    WiFi.reconnect();
  }

  MDNS.update();
  server.handleClient();

  // Flash button toggle logic
  bool reading = digitalRead(FLASH_PIN);

  if (reading == LOW && lastFlashState == HIGH &&
      (millis() - lastDebounceTime) > debounceDelay) {
    buzzerActive = !buzzerActive;   // Toggle
    lastDebounceTime = millis();
  }

  lastFlashState = reading;

  generateMetrics();
  seizureCheck();
  updateStatus();
  updateLCD();
  updateBuzzer();
}

/************ REMAINING LOGIC ************/
void generateMetrics() {
  static unsigned long lastUpdate = 0;
  unsigned long now = millis();
  if (now - lastUpdate >= 1000) {
    lastUpdate = now;
    bpm  = constrain(bpm  + random(-2, 3), 65, 95);
    spo2 = constrain(spo2 + random(-1, 2), 95, 100);
    respiration = map(bpm, 65, 95, 14, 22);
  }
}

void seizureCheck() {
  unsigned long now = millis();

  if (now - windowStartTime >= WINDOW_DURATION) {
    noInterrupts();
    int hits = vibrationHits;
    vibrationHits = 0;
    interrupts();

    lastVibrationHits = hits;

    if (hits >= SEIZURE_THRESHOLD) {
      if (!seizureDetected && !seizureSuppressed) {
        seizureDetected = true;
        seizureStartTime = now;
        lastAlertTime = now;
      }
    }

    if (seizureDetected && (now - seizureStartTime >= SUPPRESSION_DURATION)) {
      seizureDetected = false;
      seizureSuppressed = true;
    }

    if (seizureSuppressed && (now - lastAlertTime >= ALERT_COOLDOWN)) {
      seizureSuppressed = false;
    }

    windowStartTime = now;
  }
}

void updateStatus() {
  if (seizureDetected) {
    eventType = "seizure_detected";
    severity = "high";
    actionRequired = true;
  } else if (seizureSuppressed) {
    eventType = "seizure_detected_suppressed";
    severity = "low";
    actionRequired = false;
  } else {
    eventType = "normal_activity";
    severity = "low";
    actionRequired = false;
  }
}

void updateLCD() {
  lcd.setCursor(0, 0);
  lcd.print("HR:");
  lcd.print(bpm);
  lcd.print(" O2:");
  lcd.print(spo2);

  lcd.setCursor(0, 1);
  lcd.print("R:");
  lcd.print(respiration);
  lcd.print(" V:");
  lcd.print(lastVibrationHits);
}