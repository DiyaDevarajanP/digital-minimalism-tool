function startApp() {
    document.getElementById("intro-page").style.display = "none";

    const calculatorPage = document.getElementById("calculator-page");
    calculatorPage.style.display = "block";

    const box = calculatorPage.querySelector(".container");

    setTimeout(() => {
        box.classList.add("animate");
    }, 10);
}

// ---------------------
// Function to calculate focus
// ---------------------

function calculateFocus() {
    // 1️⃣ Read input values from HTML
    let studyHours = parseFloat(document.getElementById("studyHours").value);
    let distractedHours = parseFloat(document.getElementById("distractedHours").value);
    let burnoutLevel = parseInt(document.getElementById("burnoutLevel").value);

    // 2️⃣ Input validation
    if (isNaN(studyHours) || isNaN(distractedHours) || isNaN(burnoutLevel)) {
        alert("Please enter valid numbers for all fields!");
        return;
    }
    if (studyHours < 0 || distractedHours < 0 || burnoutLevel < 1 || burnoutLevel > 5) {
        alert("Please enter realistic positive numbers and burnout between 1-5!");
        return;
    }

    // 3️⃣ Core Focus calculation
    let totalTime = studyHours + distractedHours;
    let focusPercent = (studyHours / totalTime) * 100;

    // Adjust for burnout (penalty proportional to scale)
    let finalFocus = focusPercent - (burnoutLevel * 5);

    // Make sure Focus % does not go below 0 or above 100
    finalFocus = Math.max(0, Math.min(100, finalFocus));
    finalFocus = Math.round(finalFocus); // Round for display

    // 4️⃣ Determine category & color
    let focusCategory = "";
    let focusColor = "";

    if (finalFocus >= 75) {
        focusCategory = "Excellent Focus ✅";
        focusColor = "green";
    } else if (finalFocus >= 50) {
        focusCategory = "Moderate Focus ⚡";
        focusColor = "gold";
    } else {
        focusCategory = "Low Focus ⚠️";
        focusColor = "red";
    }

    // 5️⃣ Generate motivational message based on focus
    let guidanceMessage = "";
    if (finalFocus >= 90) {
    guidanceMessage = "✨ Outstanding! Your focus is excellent today. Keep this momentum going and maintain your healthy study rhythm!!";
    } else if (finalFocus >= 75) {
    guidanceMessage = "👍 Great job! Your focus level is strong. Try maintaining this consistency while minimizing small distractions.";
    } else if (finalFocus >= 50) {
    guidanceMessage = "⚡ Good effort! Your focus is moderate. Try reducing distractions and organizing your study time for better productivity.";
    } else {
    guidanceMessage = "💡 Focus needs improvement. Take a short break, relax your mind, and restart with clear plan.";
    }

    // 6️⃣ Burnout warning
    const burnoutBox = document.querySelector(".warningBox");
    const burnoutMessage = document.getElementById("burnoutMessage");

    if (burnoutLevel >= 4) {
    burnoutMessage.textContent = "⚠ High burnout detected! Your mind may be fatigued!! Take short rest to recover energy and recharge.";
    burnoutBox.style.display = "block";
    } else {
    burnoutMessage.textContent = "";
    burnoutBox.style.display = "none";
    }

    // 7️⃣ Display result section (fade in / slide effect handled by CSS)
    let resultSection = document.getElementById("resultSection");
    resultSection.style.display = "block"; // Make it visible
    resultSection.style.opacity = 0;
    setTimeout(() => { resultSection.style.opacity = 1; }, 50); // fade-in effect

    // 8️⃣ Update result texts & styles
    document.getElementById("focusPercent").textContent = finalFocus + "%";
    document.getElementById("focusPercent").style.backgroundColor = focusColor;
    document.getElementById("focusCategory").textContent = focusCategory;
    document.getElementById("focusCategory").style.color = focusColor;
    document.getElementById("guidanceMessage").textContent = guidanceMessage;


    // 9️⃣ Update pie chart / progress bar placeholder (optional)
    updateChart(finalFocus);
    drawPieChart(finalFocus);// we'll define this later

    // --- SAFE WEEKLY STORAGE (Will NOT affect existing logic) ---
try {
    let today = new Date().toISOString().split('T')[0];

    let history = JSON.parse(localStorage.getItem("focusHistory")) || [];

    // Remove today's old entry if exists
    history = history.filter(entry => entry.date !== today);

    // Add today's new score
    history.push({
        date: today,
        score: finalFocus   // IMPORTANT: use finalFocus here
    });

    // Keep only last 7 entries
    if (history.length > 7) {
        history = history.slice(-7);
    }

    localStorage.setItem("focusHistory", JSON.stringify(history));
}
catch (error) {
    console.log("Weekly storage skipped:", error);
}
// --- DISPLAY WEEKLY SUMMARY ---

let summaryDiv = document.getElementById("weeklySummary");
let historyData = JSON.parse(localStorage.getItem("focusHistory")) || [];

if (historyData.length === 0) {
    summaryDiv.innerHTML = "";
} else {

    let summaryHTML = "<h3 style='margin-bottom:10px;'>Weekly Summary</h3>";

    historyData.slice().reverse().forEach(entry => {

        // --- FORMAT DATE ---
        let dateObj = new Date(entry.date);
        let day = String(dateObj.getDate()).padStart(2, '0');
        let monthNames = ["Jan","Feb","Mar","Apr","May","Jun",
                          "Jul","Aug","Sep","Oct","Nov","Dec"];
        let month = monthNames[dateObj.getMonth()];
        let year = dateObj.getFullYear();
        let formattedDate = day + " " + month + " " + year;

        // --- CATEGORY + COLOR ---
        let category = "";
        let color = "";

        if(entry.score >= 75){
            category = "Excellent";
            color = "green";
        } else if(entry.score >= 50){
            category = "Moderate";
            color = "gold";
        } else {
            category = "Low";
            color = "red";
        }

        summaryHTML += `
            <div style="margin-bottom:6px;">
                ${formattedDate} –
                <strong style="color:${color};">
                    ${entry.score}% (${category})
                </strong>
            </div>
        `;
    });

    summaryDiv.innerHTML = summaryHTML;
}
}



function drawPieChart(focusPercent) {
    const canvas = document.getElementById("pieCanvas");
    const ctx = canvas.getContext("2d");

    // Clear previous drawing
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const radius = 100;
    const centerX = 100;
    const centerY = 100;

    let currentPercent = 0; // start animation at 0%
    const targetPercent = focusPercent; // final focus
    const step = 1; // increment per frame, can adjust speed

    function animate() {
        // Clear canvas each frame
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Calculate angles
        const focusAngle = (currentPercent / 100) * 2 * Math.PI;

        // --- Focus slice (Teal) ---
        ctx.fillStyle = "#2ec4b6"; // your teal color
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, 0, focusAngle);
        ctx.closePath();
        ctx.fill();

        // --- Remaining slice (Gray) ---
        ctx.fillStyle = "#ddd";
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, focusAngle, 2 * Math.PI);
        ctx.closePath();
        ctx.fill();

        // Increment currentPercent
        if (currentPercent < targetPercent) {
            currentPercent += step;
            requestAnimationFrame(animate);
        }
    }

    animate(); // start the animation
}

// ---------------------
// Function to update chart (placeholder)
// ---------------------

function updateChart(focusPercent) {
    let chart = document.getElementById("chart"); // div for chart

    chart.style.width = "0%";
setTimeout(() => {
    chart.style.width = focusPercent + "%";
}, 100);
    chart.style.backgroundColor = focusPercent >= 75 ? "green" : focusPercent >= 50 ? "gold" : "red";
}

