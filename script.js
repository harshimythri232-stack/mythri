let events = [];
let gpsWatchId = null;

function updateTime() {
  document.getElementById("currentTime").textContent = new Date().toLocaleString();
}
updateTime();
setInterval(updateTime, 1000);

window.addEventListener("DOMContentLoaded", () => {
  const gpsButton = document.getElementById("gpsButton");
  if (gpsButton) gpsButton.addEventListener("click", startGPS);
  const soundButton = document.getElementById("soundTestButton");
  if (soundButton) soundButton.addEventListener("click", enableAndTestSound);
});

function showGpsError(error) {
  const status = document.getElementById("gpsStatus");
  const device = document.getElementById("gpsDeviceStatus");
  const messages = {
    1: "Location permission blocked. Allow location for this website in browser settings, then try again.",
    2: "Your device could not find a location. Turn on Location Services and enable Wi-Fi or mobile data.",
    3: "Location timed out. Move near a window or try again."
  };
  status.textContent = messages[error.code] || "Location could not be read. Please try again.";
  device.textContent = "Not connected";
}

function showGpsPosition(position) {
  const lat = position.coords.latitude;
  const lon = position.coords.longitude;
  document.getElementById("location").textContent = "Live device location";
  document.getElementById("coordinates").textContent = lat.toFixed(6) + ", " + lon.toFixed(6);
  document.getElementById("gpsAccuracy").textContent = "±" + Math.round(position.coords.accuracy) + " metres";
  document.getElementById("gpsUpdated").textContent = new Date(position.timestamp).toLocaleTimeString();
  document.getElementById("gpsDeviceStatus").textContent = "Active";
  document.getElementById("gpsStatus").textContent = "Location received successfully";
  document.getElementById("connectionStatus").textContent = "GPS CONNECTED";
}

function startGPS() {
  const status = document.getElementById("gpsStatus");
  status.textContent = "GPS button clicked. Checking location access...";
  if (!window.isSecureContext) {
    status.textContent = "Open the website using its https:// address. Location is blocked on insecure pages.";
    return;
  }
  if (!navigator.geolocation) {
    status.textContent = "This browser does not support location. Try Chrome or Edge.";
    return;
  }
  status.textContent = "Asking your device for location. Please allow the browser prompt.";
  document.getElementById("gpsButton").textContent = "Retry / refresh location";
  document.getElementById("gpsDeviceStatus").textContent = "Connecting...";
  if (gpsWatchId !== null) navigator.geolocation.clearWatch(gpsWatchId);

  navigator.geolocation.getCurrentPosition(
    position => {
      showGpsPosition(position);
      gpsWatchId = navigator.geolocation.watchPosition(showGpsPosition, showGpsError, {
        enableHighAccuracy: false,
        maximumAge: 10000,
        timeout: 30000
      });
    },
    showGpsError,
    { enableHighAccuracy: false, maximumAge: 0, timeout: 30000 }
  );
}

function analyseSafety(data) {
  let score = 100;
  const reasons = [];
  if (data.heartRate > 120) { score -= 20; reasons.push("High demo heart-rate value"); }
  if (data.bodyTemp > 38) { score -= 20; reasons.push("High demo body-temperature value"); }
  if (data.environmentTemp > 40) { score -= 15; reasons.push("High demo environmental temperature"); }
  if (data.humidity > 85) { score -= 10; reasons.push("High demo humidity"); }
  if (data.emergency) { score = 20; reasons.push("Emergency demonstration activated"); }
  score = Math.max(0, Math.min(100, score));
  let status = score < 80 ? "WARNING" : "SAFE";
  let title = score < 80 ? "Unusual Demo Values" : "All Demo Values Normal";
  if (data.emergency) { status = "EMERGENCY DEMO"; title = "Simulated Emergency Alert"; }
  document.getElementById("safetyScore").textContent = score;
  document.getElementById("safetyStatus").textContent = status;
  document.getElementById("alertTitle").textContent = title;
  ["heartRate","bodyTemp","oxygen","steps","sleep","environmentTemp","humidity"].forEach(key => {
    document.getElementById(key).textContent = data[key];
  });
  document.getElementById("healthStatus").textContent = data.heartRate > 120 || data.bodyTemp > 38 ? "Review demo values" : "Demo values normal";
  document.getElementById("environmentStatus").textContent = data.environmentTemp > 40 || data.humidity > 85 ? "Review demo values" : "Demo values normal";
  const explanation = reasons.length ? "Demo analysis: " + reasons.join(", ") + ". This is not a medical diagnosis." : "Demo readings are within the project's demonstration ranges. No real health sensor is connected.";
  document.getElementById("aiExplanation").textContent = explanation;
  document.getElementById("alertMessage").textContent = explanation;
  addEvent(status, explanation);
}

function simulateNormal() {
  analyseSafety({heartRate:78,bodyTemp:36.8,oxygen:98,steps:2450,sleep:7.5,environmentTemp:28,humidity:65,movement:"Moving",emergency:false});
}
function simulateWarning() {
  analyseSafety({heartRate:132,bodyTemp:38.5,oxygen:92,steps:2450,sleep:4.2,environmentTemp:42,humidity:90,movement:"Moving",emergency:false});
}
function simulateEmergency() {
  analyseSafety({heartRate:145,bodyTemp:38.8,oxygen:88,steps:2450,sleep:3.5,environmentTemp:42,humidity:90,movement:"Stopped",emergency:true});
}
let alertAudioContext = null;

async function playAlertSound(status) {
  if (status === "SAFE") return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      document.getElementById("soundStatus").textContent = "Sound is not supported by this browser.";
      return;
    }
    if (!alertAudioContext) alertAudioContext = new AudioContextClass();
    if (alertAudioContext.state !== "running") await alertAudioContext.resume();

    const emergency = status === "EMERGENCY DEMO";
    const warningNotes = [660, 784, 988, 784, 660];
    const emergencyNotes = [880, 1175, 988, 1319, 1175, 880, 1319, 1175];
    const notes = emergency ? emergencyNotes : warningNotes;
    const beat = emergency ? 0.19 : 0.34;
    const repeats = emergency ? 3 : 2;
    const now = alertAudioContext.currentTime + 0.05;

    for (let repeat = 0; repeat < repeats; repeat++) {
      notes.forEach((frequency, index) => {
        const oscillator = alertAudioContext.createOscillator();
        const gain = alertAudioContext.createGain();
        const noteStart = now + (repeat * notes.length + index) * beat;
        oscillator.type = emergency ? "sawtooth" : "triangle";
        oscillator.frequency.setValueAtTime(frequency, noteStart);
        gain.gain.setValueAtTime(0.0001, noteStart);
        gain.gain.exponentialRampToValueAtTime(emergency ? 0.16 : 0.11, noteStart + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + beat * 0.82);
        oscillator.connect(gain);
        gain.connect(alertAudioContext.destination);
        oscillator.start(noteStart);
        oscillator.stop(noteStart + beat * 0.85);
      });
    }
    document.getElementById("soundStatus").textContent = emergency
      ? "Emergency musical alarm played"
      : "Warning musical alarm played";
  } catch (error) {
    document.getElementById("soundStatus").textContent = "Sound blocked. Click Enable / Test Alert Sound first and check volume.";
    console.warn("Alert sound could not play", error);
  }
}
async function enableAndTestSound() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      document.getElementById("soundStatus").textContent = "This browser does not support alert sound.";
      return;
    }
    if (!alertAudioContext) alertAudioContext = new AudioContextClass();
    if (alertAudioContext.state !== "running") await alertAudioContext.resume();
    const oscillator = alertAudioContext.createOscillator();
    const gain = alertAudioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 800;
    gain.gain.value = 0.15;
    oscillator.connect(gain);
    gain.connect(alertAudioContext.destination);
    oscillator.start();
    oscillator.stop(alertAudioContext.currentTime + 0.35);
    document.getElementById("soundStatus").textContent = "Sound enabled. Test beep played.";
  } catch (error) {
    document.getElementById("soundStatus").textContent = "Could not play sound. Check browser and computer volume.";
  }
}

function addEvent(status, message) {
  if (status !== "SAFE") playAlertSound(status);
  const time = new Date().toLocaleTimeString();
  events.unshift({time,status,message});
  events = events.slice(0,10);
  displayHistory();

  const baseStatus = document.getElementById("baseCampStatus");
  const baseAlert = document.getElementById("baseCampAlert");
  if (baseStatus && baseAlert) {
    const isAlert = status !== "SAFE";
    baseStatus.textContent = isAlert ? "ATTENTION REQUIRED — DEMO ALERT" : "Monitoring demo data — no real soldier connected";
    baseStatus.className = isAlert ? "basecamp-status warning" : "basecamp-status";
    baseAlert.textContent = isAlert
      ? "DEMO ALERT | Soldier Tanav (ID: 7726) | " + status + " | " + time + " | " + message
      : "No unusual demo readings. Last check: " + time;
  }
}
function displayHistory() {
  const history = document.getElementById("eventHistory");
  history.replaceChildren();
  if (!events.length) { history.textContent = "No events recorded yet."; return; }
  events.forEach(event => {
    const item = document.createElement("div");
    item.className = "event";
    const heading = document.createElement("strong");
    heading.textContent = event.status + " | " + event.time;
    const message = document.createElement("p");
    message.textContent = event.message;
    item.append(heading,message);
    history.appendChild(item);
  });
}
function clearHistory() { events = []; displayHistory(); }
simulateNormal();