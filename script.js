let events = [];
let gpsWatchId = null;

function updateTime() {
  document.getElementById("currentTime").textContent = new Date().toLocaleString();
}
updateTime();
setInterval(updateTime, 1000);

function startGPS() {
  const status = document.getElementById("gpsStatus");
  if (!("geolocation" in navigator)) {
    status.textContent = "GPS is not supported by this browser";
    return;
  }
  status.textContent = "Requesting location permission...";
  document.getElementById("gpsButton").textContent = "Refresh live location";
  if (gpsWatchId !== null) navigator.geolocation.clearWatch(gpsWatchId);
  gpsWatchId = navigator.geolocation.watchPosition(
    position => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      document.getElementById("location").textContent = "Live device location";
      document.getElementById("coordinates").textContent = lat.toFixed(5) + ", " + lon.toFixed(5);
      document.getElementById("gpsAccuracy").textContent = "±" + Math.round(position.coords.accuracy) + " metres";
      document.getElementById("gpsUpdated").textContent = new Date(position.timestamp).toLocaleTimeString();
      document.getElementById("gpsDeviceStatus").textContent = "Active";
      status.textContent = "Live GPS active";
      document.getElementById("connectionStatus").textContent = "GPS CONNECTED";
    },
    error => {
      const messages = {
        1: "Permission denied. Allow location in browser settings.",
        2: "Location unavailable. Check device location settings.",
        3: "Location request timed out. Try again."
      };
      status.textContent = messages[error.code] || "Could not get location";
      document.getElementById("gpsDeviceStatus").textContent = "Unavailable";
    },
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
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
  document.getElementById("movement").textContent = data.movement || "Not measured";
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
function addEvent(status, message) {
  events.unshift({time:new Date().toLocaleTimeString(),status,message});
  events = events.slice(0,10);
  displayHistory();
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