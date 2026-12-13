#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <math.h>

#define CONTROL_PIN 0   // BOOT button

const char* ssid = "Diva";
const char* password = "12345678";

WebServer server(80);

bool acquisitionEnabled = false;
bool previousButtonState = HIGH;
unsigned long lastToggleTime = 0;
const unsigned long debounceInterval = 250;

float t = 0.0;

// --------------------------------------------
// Internal Signal Generator
// --------------------------------------------
int generateSignal() {
  float baseline = 2000 + 100 * sin(t);
  float qrs = 800 * exp(-pow((t - 1.5), 2) * 25);
  t += 0.05;
  if (t > 6.28) t = 0;
  return (int)(baseline + qrs);
}

// --------------------------------------------
// API Handler
// --------------------------------------------
void handleSignal() {

  // Handle preflight (OPTIONS)
  if (server.method() == HTTP_OPTIONS) {
    server.sendHeader("Access-Control-Allow-Origin", "*");
    server.sendHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    server.sendHeader("Access-Control-Allow-Headers", "Content-Type");
    server.send(204);
    return;
  }

  // CORS headers
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type");

  if (!acquisitionEnabled) {
    server.send(200, "application/json",
      "{\"status\":\"INACTIVE\"}");
    return;
  }

  int signal = generateSignal();
  int bpm = 75 + random(-2, 3);
  int hrv = 40 + random(-3, 3);

  String response = "{";
  response += "\"status\":\"ACQUIRING\",";
  response += "\"signal\":" + String(signal) + ",";
  response += "\"bpm\":" + String(bpm) + ",";
  response += "\"hrv\":" + String(hrv);
  response += "}";

  server.send(200, "application/json", response);
}

// --------------------------------------------
// Setup
// --------------------------------------------
void setup() {
  Serial.begin(115200);
  pinMode(CONTROL_PIN, INPUT_PULLUP);

  WiFi.begin(ssid, password);

  Serial.print("Connecting to WiFi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.print("Connected. IP: ");
  Serial.println(WiFi.localIP());

  // mDNS hostname
  if (MDNS.begin("cardia")) {
    Serial.println("mDNS responder started");
    Serial.println("Access via: http://cardia.local/api/v1/signal");
  } else {
    Serial.println("Error starting mDNS");
  }

  server.on("/api/v1/signal", handleSignal);
  server.begin();

  Serial.println("Signal Acquisition Controller Ready");
}

// --------------------------------------------
// Main Loop
// --------------------------------------------
void loop() {
  server.handleClient();

  bool currentButtonState = digitalRead(CONTROL_PIN);

  // Toggle acquisition on button press
  if (currentButtonState == LOW &&
      previousButtonState == HIGH &&
      (millis() - lastToggleTime) > debounceInterval) {

    acquisitionEnabled = !acquisitionEnabled;
    lastToggleTime = millis();

    Serial.println("--------------------");
    Serial.print("Acquisition State: ");
    Serial.println(acquisitionEnabled ? "ACQUIRING" : "INACTIVE");
  }

  previousButtonState = currentButtonState;
}