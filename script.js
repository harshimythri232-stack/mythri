
// JUNGLE GUARD - Safety Simulation System

// Display current time
function updateTime() {
    document.getElementById("currentTime").innerText =
        new Date().toLocaleString();
}

updateTime();
setInterval(updateTime, 1000);

// Safety event history
let events = [];

// Main function to analyse simulated readings
function analyseSafety(data) {

    let score = 100;
    let reasons = [];

    // Demonstration rules only.
    // These are NOT medical thresholds.

    if (data.heartRate > 120) {
        score -= 20;
        reasons.push("Unusual simulated heart-rate reading");
    }

    if (data.bodyTemp > 38) {
        score -= 20;
        reasons.push("Elevated simulated body-temperature reading");
    }

    if (data.environmentTemp > 40) {
        score -= 15;
        reasons.push("High environmental temperature");
    }

    if (data.humidity > 85) {
        score -= 10;
        reasons.push("High humidity reading");
    }

    if (data.emergency) {
        score = 20;
        reasons.push("Emergency demonstration activated");
    }

    score = Math.max(0, Math.min(100, score));

    let status = "SAFE";
    let title = "All Systems Normal";

    if (score < 80) {
        status = "WARNING";
        title = "Unusual Conditions Detected";
    }

    if (data.emergency) {
        status = "EMERGENCY DEMO";
        title = "Simulated Emergency Alert";
    }

    // Update dashboard
    document.getElementById("safetyScore").innerText = score;

    document.getElementById("safetyStatus").innerText = status;

    document.getElementById("alertTitle").innerText = title;

    document.getElementById("heartRate").innerText = data.heartRate;

    document.getElementById("bodyTemp").innerText = data.bodyTemp;

    document.getElementById("environmentTemp").innerText =
        data.environmentTemp;

    document.getElementById("humidity").innerText = data.humidity;

    document.getElementById("movement").innerText = data.movement;

    document.getElementById("healthStatus").innerText =
        data.heartRate > 120 || data.bodyTemp > 38
        ? "Review Required" : "Normal";

    document.getElementById("environmentStatus").innerText =
        data.environmentTemp > 40 || data.humidity > 85
        ? "Review Required" : "Normal";

    document.getElementById("deviceStatus").innerText = "Online";

    let explanation;

    if (reasons.length === 0) {
        explanation =
            "All simulated readings are within the demonstration ranges. No unusual conditions detected.";
    } else {
        explanation =
            "Analysis identified: " + reasons.join(", ") +
            ". This requires attention in the simulation.";
    }

    document.getElementById("aiExplanation").innerText = explanation;

    document.getElementById("alertMessage").innerText = explanation;

    // Record event
    addEvent(status, explanation);
}

// Normal simulation
function simulateNormal() {

    let data = {
        heartRate: 78,
        bodyTemp: 36.8,
        environmentTemp: 28,
        humidity: 65,
        movement: "Moving",
        emergency: false
    };

    analyseSafety(data);
}

// Unusual simulation
function simulateWarning() {

    let data = {
        heartRate: 132,
        bodyTemp: 38.5,
        environmentTemp: 42,
        humidity: 90,
        movement: "Moving",
        emergency: false
    };

    analyseSafety(data);
}

// Emergency demonstration
function simulateEmergency() {

    let data = {
        heartRate: 145,
        bodyTemp: 38.8,
        environmentTemp: 42,
        humidity: 90,
        movement: "Stopped",
        emergency: true
    };

    analyseSafety(data);
}

// Add event to history
function addEvent(status, explanation) {

    let event = {
        time: new Date().toLocaleTimeString(),
        status: status,
        message: explanation
    };

    events.unshift(event);

    // Keep the latest 10 events
    events = events.slice(0, 10);

    displayHistory();
}

// Display event history
function displayHistory() {

    let history = document.getElementById("eventHistory");

    history.innerHTML = "";

    if (events.length === 0) {
        history.innerHTML = "<p>No events recorded yet.</p>";
        return;
    }

    events.forEach(function(event) {

        let item = document.createElement("div");

        item.className = "event";

        let heading = document.createElement("strong");
        heading.textContent = event.status + " | " + event.time;

        let message = document.createElement("p");
        message.textContent = event.message;

        item.appendChild(heading);
        item.appendChild(message);

        history.appendChild(item);
    });
}

// Clear history
function clearHistory() {

    events = [];

    displayHistory();
}

// Start with normal readings
simulateNormal();
