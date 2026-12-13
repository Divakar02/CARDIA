#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

/************ WIFI ************/
const char* ssid     = "Diva";
const char* password = "12345678";

/************ SERVER ************/
ESP8266WebServer server(80);

/************ PIN CONFIG ************/
#define SDA_PIN D2
#define SCL_PIN D1
#define VIB_PIN D5

/************ LCD ************/
LiquidCrystal_I2C lcd(0x27, 16, 2);

/************ SEIZURE VARIABLES ************/
volatile int vibrationHits = 0;
unsigned long windowStartTime = 0;
unsigned long lastAlertTime   = 0;

#define WINDOW_DURATION   4500UL
#define SEIZURE_THRESHOLD 20
#define ALERT_COOLDOWN    25000UL

bool seizureDetected   = false;
int  lastVibrationHits = 0;

/************ HEART METRICS (SIMULATED) ************/
int bpm         = 75;
int spo2        = 98;
int respiration = 16;

/************ VIBRATION API VARIABLES ************/
String eventType = "vibration_detection";
String severity = "low";
bool actionRequired = false;

/************ ISR ************/
void ICACHE_RAM_ATTR vibrationISR() {
  vibrationHits++;
}

/************ CORS ************/
void sendCORS() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Cache-Control", "no-cache");
}

/************ SETUP ************/
void setup() {
  Serial.begin(115200);

  pinMode(VIB_PIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(VIB_PIN), vibrationISR, FALLING);

  Wire.begin(SDA_PIN, SCL_PIN);
  Wire.setClock(100000);

  lcd.init();
  lcd.backlight();
  lcd.print("CARDIA Booting");
  delay(1500);
  lcd.clear();

  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  lcd.print("Connecting WiFi");

  unsigned long wifiStart = millis();
  while (WiFi.status() != WL_CONNECTED) {
    if (millis() - wifiStart > 15000) {
      Serial.println("WiFi timeout, restarting...");
      ESP.restart();
    }
    delay(500);
  }

  lcd.clear();
  lcd.print("WiFi Connected");
  Serial.println("=== CARDIA ONLINE ===");
  Serial.print("IP: ");
  Serial.println(WiFi.localIP());

  windowStartTime = millis();

  server.on("/status", HTTP_GET, handleAPI);
  server.on("/vibration", HTTP_GET, handleStatusAPI);  // New vibration API endpoint
  server.on("/status", HTTP_OPTIONS, []() {
    sendCORS();
    server.send(204);
  });
  server.on("/vibration", HTTP_OPTIONS, []() {  // CORS for new endpoint
    sendCORS();
    server.send(204);
  });
  server.begin();

  delay(1500);
  lcd.clear();
}

/************ LOOP ************/
void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    WiFi.reconnect();
  }

  server.handleClient();
  generateMetrics();
  seizureCheck();
  updateLCD();
  updateVibrationStatus();  // Update vibration status variables
}

/************ GENERATE HEART VALUES ************/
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

/************ SEIZURE LOGIC ************/
void seizureCheck() {
  unsigned long now = millis();

  if (now - windowStartTime >= WINDOW_DURATION) {
    noInterrupts();
    int hits = vibrationHits;
    vibrationHits = 0;
    interrupts();

    lastVibrationHits = hits;

    bool alertAllowed = (now - lastAlertTime) > ALERT_COOLDOWN;

    if (hits >= SEIZURE_THRESHOLD && alertAllowed) {
      seizureDetected = true;
      lastAlertTime   = now;
      Serial.print("!!! SEIZURE DETECTED !!! hits=");
      Serial.println(hits);
    } else if (!seizureDetected || alertAllowed) {
      seizureDetected = false;
    }

    windowStartTime = now;
  }
}

/************ UPDATE VIBRATION STATUS ************/
void updateVibrationStatus() {
  static unsigned long lastUpdate = 0;
  unsigned long now = millis();
  
  if (now - lastUpdate >= 1000) {  // Update every second
    lastUpdate = now;
    
    if (seizureDetected) {
      eventType = "seizure_detected";
      severity = "high";
      actionRequired = true;
    } else if (lastVibrationHits > 0) {
      eventType = "vibration_detected";
      if (lastVibrationHits >= 10) {
        severity = "medium";
        actionRequired = true;
      } else {
        severity = "low";
        actionRequired = false;
      }
    } else {
      eventType = "no_vibration";
      severity = "none";
      actionRequired = false;
    }
  }
}

/************ LCD DISPLAY ************/
void updateLCD() {
  static int  lastBpm = -1, lastSpo2 = -1, lastResp = -1, lastVib = -1;
  static bool lastSeizure = false;

  if (bpm == lastBpm && spo2 == lastSpo2 &&
      respiration == lastResp && lastVibrationHits == lastVib &&
      seizureDetected == lastSeizure) {
    return;
  }

  lastBpm     = bpm;
  lastSpo2    = spo2;
  lastResp    = respiration;
  lastVib     = lastVibrationHits;
  lastSeizure = seizureDetected;

  char row0[17];
  snprintf(row0, sizeof(row0), "HR:%-3d O2:%-3d   ", bpm, spo2);
  lcd.setCursor(0, 0);
  lcd.print(row0);

  char row1[17];
  snprintf(row1, sizeof(row1), "R:%-2d V:%-3d %s",
           respiration, lastVibrationHits,
           seizureDetected ? "ALRT" : "SAFE");
  lcd.setCursor(0, 1);
  lcd.print(row1);
}

/************ API ************/
void handleAPI() {
  sendCORS();

  char json[128];
  snprintf(json, sizeof(json),
    "{\"bpm\":%d,\"spo2\":%d,\"respiration\":%d,"
    "\"vibration_hits\":%d,\"seizure_detected\":%s}",
    bpm, spo2, respiration,
    lastVibrationHits,
    seizureDetected ? "true" : "false"
  );

  server.send(200, "application/json", json);
}

/************ API Handler ************/
void handleStatusAPI() {

  sendCORS();  // 🚨 THIS IS THE FIX

  server.sendHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  server.sendHeader("Pragma", "no-cache");
  server.sendHeader("Expires", "-1");

  String json = "{";
  json += "\"device_id\":\"ESP32_SEIZURE_001\",";
  json += "\"event\":\"" + eventType + "\",";
  json += "\"vibration_hits\":" + String(lastVibrationHits) + ",";
  json += "\"severity\":\"" + severity + "\",";
  json += "\"action_required\":" + String(actionRequired ? "true" : "false") + ",";
  json += "\"timestamp_sec\":" + String(millis() / 1000);
  json += "}";

  server.send(200, "application/json", json);
}