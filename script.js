
// ============================================
// ELECTROTRACK - SMART ENERGY MANAGEMENT
// ============================================

// ---------- DATA STORAGE ----------

let appliances = JSON.parse(localStorage.getItem("electroAppliances") || "[]");
let billHistory = JSON.parse(localStorage.getItem("electroHistory") || "[]");
let monthlyGoal = Number(localStorage.getItem("electroGoal") || 0);

let charts = {};

const plannerAppliances = {
    "Fan": 75,
    "Refrigerator": 150,
    "Television": 100,
    "Air Conditioner": 1500,
    "Washing Machine": 500,
    "Lights": 20
};

function saveData() {
    localStorage.setItem("electroAppliances", JSON.stringify(appliances));
    localStorage.setItem("electroHistory", JSON.stringify(billHistory));
    localStorage.setItem("electroGoal", monthlyGoal);
}

function element(id) {
    return document.getElementById(id);
}

function number(value) {
    return Number(value).toLocaleString("en-PK", {
        maximumFractionDigits: 2
    });
}

function money(value) {
    return "Rs. " + Number(value).toLocaleString("en-PK", {
        maximumFractionDigits: 2
    });
}


// ---------- DASHBOARD ----------


async function updateDashboard() {
    try {
        const response = await fetch("/.netlify/functions/electrotrack", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                action: "consumption",
                days: 30,
                rate: 65,
                appliances: appliances.map(item => ({
                    name: item.name,
                    watts: item.watts,
                    quantity: item.quantity,
                    hours: item.hours
                }))
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Consumption calculation failed.");
        }

        const dailyTotal = result.dailyUnits;
        const monthlyTotal = result.totalUnits;

        element("totalUnits").textContent =
            number(monthlyTotal) + " kWh";

        element("estimatedBill").textContent =
            money(result.estimatedBill);

        element("applianceCount").textContent = appliances.length;

        element("remainingUnits").textContent = monthlyGoal > 0
            ? number(monthlyGoal - monthlyTotal) + " kWh"
            : "—";

        element("totalDailyConsumption").textContent =
            number(dailyTotal) + " kWh";

        element("totalMonthlyConsumption").textContent =
            number(monthlyTotal) + " kWh";

        renderApplianceTables();
        updateGoalProgress();
        updateComparisonOptions();
        updateDashboardCharts();

    } catch (error) {
        console.error("Backend error:", error);
        alert("Could not calculate consumption through the backend.");
    }
}



// ---------- APPLIANCE TABLES ----------

function renderApplianceTables() {
    const table = element("applianceTableBody");
    const dashboardTable = element("dashboardApplianceList");

    table.innerHTML = "";
    dashboardTable.innerHTML = "";

    if (appliances.length === 0) {
        table.innerHTML = `
            <tr><td colspan="7" class="empty-cell">
                No appliances added yet.
            </td></tr>`;

        dashboardTable.innerHTML = `
            <tr><td colspan="4" class="empty-cell">
                No appliances added yet. Start by adding one below.
            </td></tr>`;

        return;
    }

    appliances.forEach((item, index) => {
        const row = document.createElement("tr");

        const values = [
            item.name,
            item.watts + " W",
            item.quantity,
            number(item.hours) + " hrs",
            number(item.daily),
            number(item.monthly)
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "secondary-btn delete-appliance";
        deleteButton.dataset.index = index;

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        table.appendChild(row);
    });

    appliances.slice(-5).reverse().forEach(item => {
        const row = document.createElement("tr");

        [item.name, item.quantity, number(item.hours) + " hrs",
            number(item.monthly) + " kWh"].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        dashboardTable.appendChild(row);
    });
}

// ---------- ADD APPLIANCE ----------

element("applianceForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = element("applianceName").value.trim();
    const watts = Number(element("applianceWatts").value);
    const quantity = Number(element("applianceQuantity").value);
    const hours = Number(element("applianceHours").value);

    if (!name || watts <= 0 || quantity <= 0 ||
        hours < 0 || hours > 24 ||
        !Number.isFinite(watts * quantity * hours)) {
        alert("Please enter valid appliance details. Daily hours must be between 0 and 24.");
        return;
    }

    try {
        const response = await fetch("/.netlify/functions/electrotrack", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                action: "consumption",
                days: 30,
                rate: 65,
                appliances: [
                    ...appliances.map(item => ({
                        name: item.name,
                        watts: item.watts,
                        quantity: item.quantity,
                        hours: item.hours
                    })),
                    { name, watts, quantity, hours }
                ]
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to add appliance.");
        }

        const daily = (watts * quantity * hours) / 1000;
        const monthly = daily * 30;

        appliances.push({
            name,
            watts,
            quantity,
            hours,
            daily,
            monthly
        });

        saveData();
        await updateDashboard();

        this.reset();
        element("applianceQuantity").value = 1;

        alert("Your appliance has been added successfully!");

    } catch (error) {
        console.error("Backend error:", error);
        alert("Could not connect to the backend. Appliance was not added.");
    }
});


// ---------- DELETE APPLIANCE ----------

document.addEventListener("click", async function(event) {
    if (event.target.classList.contains("delete-appliance")) {
        const index = Number(event.target.dataset.index);

        if (!confirm("Do you want to delete this appliance?")) {
            return;
        }

        const updatedAppliances = appliances.filter(
            (item, i) => i !== index
        );

        try {
            const response = await fetch("/.netlify/functions/electrotrack", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    action: "consumption",
                    days: 30,
                    rate: 65,
                    appliances: updatedAppliances.map(item => ({
                        name: item.name,
                        watts: item.watts,
                        quantity: item.quantity,
                        hours: item.hours
                    }))
                })
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Delete operation failed.");
            }

            appliances.splice(index, 1);

            saveData();
            await updateDashboard();

            alert("Appliance deleted successfully!");

        } catch (error) {
            console.error("Backend error:", error);
            alert("Could not connect to the backend. Appliance was not deleted.");
        }
    }
});

// ---------- BILL CALCULATOR ----------

element("billCalculatorForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const units = Number(element("billUnits").value);
    const rate = Number(element("unitRate").value);

    if (!Number.isFinite(units) || !Number.isFinite(rate) ||
        units < 0 || rate < 0) {
        alert("Please enter valid units and rate.");
        return;
    }

    try {
        const response = await fetch("/.netlify/functions/electrotrack", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                action: "calculate",
                units: units,
                rate: rate
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Calculation failed.");
        }

        element("billResult").textContent = money(result.bill);
        element("resultUnits").textContent = number(result.units) + " units";
        element("resultRate").textContent = money(result.rate) + " per unit";

    } catch (error) {
        console.error("Backend error:", error);
        alert("Could not connect to the backend. Please try again.");
    }
});

// ---------- SMART CONSUMPTION PLANNER ----------

element("plannerForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const limit = Number(element("monthlyLimit").value);
    const days = Number(element("billingDays").value);

    if (limit <= 0 || days <= 0 || days > 366) {
        alert("Enter a valid monthly allowance and billing period.");
        return;
    }

    const selected = Array.from(
        document.querySelectorAll(
            'input[name="plannerAppliance"]:checked'
        )
    );

    const customName = element("customPlannerName").value.trim();
    const customWatts = Number(element("customPlannerWatts").value);

    if (customWatts > 0 && !customName) {
        alert("Please enter a name for your custom appliance.");
        return;
    }

    if (customName && customWatts <= 0) {
        alert("Please enter a valid wattage for your custom appliance.");
        return;
    }

    const selectedItems = selected.map(input => ({
        name: input.value,
        watts: plannerAppliances[input.value]
    }));

    if (customName && customWatts > 0) {
        selectedItems.push({
            name: customName,
            watts: customWatts
        });
    }

    if (selectedItems.length === 0) {
        alert("Please select at least one appliance.");
        return;
    }

    // Divide the daily energy allowance equally between
    // the selected appliances, subject to a 24-hour limit.

    let remainingEnergy = limit / days;
    let activeItems = selectedItems.map(item => ({ ...item }));
    let results = [];

    while (activeItems.length > 0) {
        const share = remainingEnergy / activeItems.length;
        let nextActive = [];

        activeItems.forEach(item => {
            const maximumDailyEnergy = item.watts * 24 / 1000;

            if (maximumDailyEnergy <= share) {
                results.push({
                    ...item,
                    hours: 24,
                    dailyUnits: maximumDailyEnergy
                });

                remainingEnergy -= maximumDailyEnergy;
            } else {
                nextActive.push(item);
            }
        });

        if (nextActive.length === activeItems.length) {
            nextActive.forEach(item => {
                const dailyUnits = remainingEnergy / nextActive.length;
                const hours = (dailyUnits * 1000) / item.watts;

                results.push({
                    ...item,
                    hours,
                    dailyUnits
                });
            });

            remainingEnergy = 0;
            break;
        }

        activeItems = nextActive;
    }

    const plannedDaily = results.reduce(
        (sum, item) => sum + item.dailyUnits, 0
    );

    const plannedMonthly = plannedDaily * days;
    const remaining = limit - plannedMonthly;

    element("dailyAllowance").textContent =
        number(limit / days) + " kWh";

    element("plannerMonthlyUsage").textContent =
        number(plannedMonthly) + " kWh";

    element("plannerRemaining").textContent =
        number(remaining) + " kWh";

    const table = element("plannerTableBody");
    table.innerHTML = "";

    results.forEach(item => {
        const row = document.createElement("tr");

        [
            item.name,
            item.watts + " W",
            number(item.hours) + " hours",
            number(item.dailyUnits) + " kWh"
        ].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        table.appendChild(row);
    });

    element("plannerMessage").textContent =
        "This is a suggested energy allocation, not a prediction of actual appliance usage.";

    element("plannerResults").style.display = "block";

    createChart("plannerChart", "bar", {
        labels: results.map(item => item.name),
        datasets: [{
            label: "Daily Consumption (kWh)",
            data: results.map(item => item.dailyUnits),
            backgroundColor: [
                "#E8AFC5", "#A9D1EA", "#C8B8E6",
                "#A9DCC9", "#F2D5A7", "#B7CBE8"
            ],
            borderRadius: 7
        }]
    });

    element("plannerResults").scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
});


// ---------- APPLIANCE COMPARISON ----------

function updateComparisonOptions() {
    const first = element("compareFirst");
    const second = element("compareSecond");

    const oldFirst = first.value;
    const oldSecond = second.value;

    first.innerHTML = '<option value="">Select appliance</option>';
    second.innerHTML = '<option value="">Select appliance</option>';

    appliances.forEach((item, index) => {
        [first, second].forEach(select => {
            const option = document.createElement("option");
            option.value = index;
            option.textContent = item.name;
            select.appendChild(option);
        });
    });

    if (oldFirst !== "" && Number(oldFirst) < appliances.length) {
        first.value = oldFirst;
    }

    if (oldSecond !== "" && Number(oldSecond) < appliances.length) {
        second.value = oldSecond;
    }
}

element("comparisonForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const firstIndex = element("compareFirst").value;
    const secondIndex = element("compareSecond").value;

    if (firstIndex === "" || secondIndex === "") {
        alert("Please select two appliances.");
        return;
    }

    if (firstIndex === secondIndex) {
        alert("Please choose two different appliances.");
        return;
    }

    const first = appliances[Number(firstIndex)];
    const second = appliances[Number(secondIndex)];

    const difference = Math.abs(first.monthly - second.monthly);

    let message;

    if (first.monthly > second.monthly) {
        message = `${first.name} uses ${number(difference)} kWh more per month than ${second.name}.`;
    } else {
        message = `${second.name} uses ${number(difference)} kWh more per month than ${first.name}.`;
    }

    const result = element("comparisonResults");
    result.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = "Your Comparison";

    const firstLine = document.createElement("p");
    firstLine.textContent =
        `${first.name}: ${number(first.monthly)} kWh/month`;

    const secondLine = document.createElement("p");
    secondLine.textContent =
        `${second.name}: ${number(second.monthly)} kWh/month`;

    const conclusion = document.createElement("p");
    conclusion.textContent = message;

    result.append(heading, firstLine, secondLine, conclusion);

    createChart("comparisonChart", "bar", {
        labels: [first.name, second.name],
        datasets: [{
            label: "Monthly Consumption (kWh)",
            data: [first.monthly, second.monthly],
            backgroundColor: ["#E8AFC5", "#A9D1EA"],
            borderRadius: 7
        }]
    });
});


// ---------- MONTHLY GOAL ----------

if (monthlyGoal > 0) {
    element("goalUnits").value = monthlyGoal;
}

element("goalForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const goal = Number(element("goalUnits").value);

    if (goal <= 0) {
        alert("Please enter a valid monthly goal.");
        return;
    }

    monthlyGoal = goal;

    saveData();
    updateDashboard();

    alert("Your monthly goal has been saved!");
});

function updateGoalProgress() {
    const used = appliances.reduce(
        (sum, item) => sum + item.monthly, 0
    );

    if (monthlyGoal <= 0) {
        element("goalPercentage").textContent = "0%";
        element("goalUsed").textContent = number(used) + " kWh";
        element("goalTarget").textContent = "Not set";
        element("goalRemaining").textContent = "—";
        element("goalProgressBar").style.width = "0%";
        element("goalMessage").textContent =
            "Set a monthly target to begin tracking your progress.";
        return;
    }

    const percentage = (used / monthlyGoal) * 100;
    const remaining = monthlyGoal - used;

    element("goalUsed").textContent = number(used) + " kWh";
    element("goalTarget").textContent = number(monthlyGoal) + " kWh";
    element("goalRemaining").textContent = number(remaining) + " kWh";
    element("goalPercentage").textContent =
        Math.round(percentage) + "%";

    element("goalProgressBar").style.width =
        Math.min(percentage, 100) + "%";

    if (percentage > 100) {
        element("goalMessage").textContent =
            "Your estimated usage has exceeded your monthly target.";
    } else if (percentage >= 80) {
        element("goalMessage").textContent =
            "You are getting close to your target. Keep an eye on your usage!";
    } else {
        element("goalMessage").textContent =
            "Great! Your estimated usage is currently within your target.";
    }
}


// ---------- BILL HISTORY ----------

element("historyForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const month = element("recordMonth").value;
    const units = Number(element("recordUnits").value);
    const bill = Number(element("recordBill").value);

    if (!month || units < 0 || bill < 0) {
        alert("Please enter valid bill details.");
        return;
    }

    if (billHistory.some(item => item.month === month)) {
        alert("A record for this month already exists. Delete it first if you want to replace it.");
        return;
    }

    billHistory.push({ month, units, bill });

    billHistory.sort((a, b) => a.month.localeCompare(b.month));

    saveData();
    renderHistory();

    this.reset();

    alert("Your bill record has been saved!");
});

function renderHistory() {
    const table = element("historyTableBody");
    table.innerHTML = "";

    if (billHistory.length === 0) {
        table.innerHTML = `
            <tr><td colspan="4" class="empty-cell">
                No bill records saved yet.
            </td></tr>`;
    } else {
        billHistory.forEach((item, index) => {
            const row = document.createElement("tr");

            const month = document.createElement("td");
            month.textContent = item.month;

            const units = document.createElement("td");
            units.textContent = number(item.units) + " kWh";

            const bill = document.createElement("td");
            bill.textContent = money(item.bill);

            const action = document.createElement("td");
            const button = document.createElement("button");

            button.textContent = "Delete";
            button.className = "secondary-btn delete-history";
            button.dataset.index = index;

            action.appendChild(button);
            row.append(month, units, bill, action);
            table.appendChild(row);
        });
    }

    createHistoryChart();
}

document.addEventListener("click", function(event) {
    if (event.target.classList.contains("delete-history")) {
        const index = Number(event.target.dataset.index);

        if (confirm("Delete this bill record?")) {
            billHistory.splice(index, 1);
            saveData();
            renderHistory();
        }
    }
});


// ---------- ENERGY SAVING TIPS ----------

const tips = {
    "high-bills": {
        title: "How to Reduce High Electricity Bills",
        points: [
            "Switch off appliances when they are not in use.",
            "Avoid leaving devices on standby unnecessarily.",
            "Use energy-efficient appliances.",
            "Monitor your electricity consumption regularly."
        ]
    },

    "cooling": {
        title: "Smart Cooling Tips",
        points: [
            "Keep air conditioner filters clean.",
            "Close doors and windows while using cooling appliances.",
            "Use fans to improve air circulation.",
            "Choose a comfortable, moderate AC temperature."
        ]
    },

    "appliances": {
        title: "Use Your Appliances Efficiently",
        points: [
            "Run washing machines with suitable loads.",
            "Keep refrigerator doors closed.",
            "Check the power rating before buying appliances.",
            "Switch off devices completely when not needed."
        ]
    },

    "lighting": {
        title: "Save Electricity Through Lighting",
        points: [
            "Replace traditional bulbs with LED lights.",
            "Use natural daylight whenever possible.",
            "Turn off lights when leaving a room.",
            "Avoid unnecessary decorative lighting."
        ]
    },

    "monthly-costs": {
        title: "Manage Your Monthly Electricity Costs",
        points: [
            "Set a realistic monthly unit target.",
            "Record your monthly electricity bills.",
            "Compare your usage from month to month.",
            "Identify appliances that consume the most electricity."
        ]
    }
};

document.querySelectorAll(".tip-card").forEach(button => {
    button.addEventListener("click", function() {
        const tip = tips[this.dataset.tip];

        if (!tip) return;

        const content = element("tipContent");
        content.innerHTML = "";

        const heading = document.createElement("h3");
        heading.textContent = tip.title;

        const list = document.createElement("ul");

        tip.points.forEach(point => {
            const li = document.createElement("li");
            li.textContent = point;
            list.appendChild(li);
        });

        content.append(heading, list);

        element("tipDetails").style.display = "block";

        element("tipDetails").scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });
    });
});

element("backToTips").addEventListener("click", function() {
    element("tipDetails").style.display = "none";
});


// ---------- CHART FUNCTION ----------

function createChart(canvasId, type, data) {
    if (typeof Chart === "undefined") return;

    const canvas = element(canvasId);
    if (!canvas) return;

    if (charts[canvasId]) {
        charts[canvasId].destroy();
    }

    charts[canvasId] = new Chart(canvas, {
        type: type,
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: type === "doughnut" ? "bottom" : "top",
                    labels: {
                        boxWidth: 10,
                        usePointStyle: true,
                        font: {
                            family: "DM Sans",
                            size: 10
                        }
                    }
                }
            },
            scales: type === "doughnut" ? {} : {
                y: {
                    beginAtZero: true,
                    ticks: {
                        font: { size: 9 }
                    },
                    grid: {
                        color: "#F1EDF3"
                    }
                },
                x: {
                    ticks: {
                        font: { size: 9 }
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}


// ---------- DASHBOARD CHARTS ----------

function updateDashboardCharts() {
    if (typeof Chart === "undefined") return;

    const daily = appliances.reduce(
        (sum, item) => sum + item.daily, 0
    );

    const monthly = appliances.reduce(
        (sum, item) => sum + item.monthly, 0
    );

    createChart("consumptionChart", "bar", {
        labels: ["Daily Usage", "Monthly Usage"],
        datasets: [{
            label: "Electricity Consumption (kWh)",
            data: [daily, monthly],
            backgroundColor: ["#A9D1EA", "#E8AFC5"],
            borderRadius: 7,
            barThickness: 45
        }]
    });

    if (appliances.length === 0) {
        createChart("applianceChart", "doughnut", {
            labels: ["No appliance data"],
            datasets: [{
                data: [1],
                backgroundColor: ["#EEEAF1"],
                borderWidth: 0
            }]
        });
    } else {
        createChart("applianceChart", "doughnut", {
            labels: appliances.map(item => item.name),
            datasets: [{
                data: appliances.map(item => item.monthly),
                backgroundColor: [
                    "#E8AFC5",
                    "#A9D1EA",
                    "#C8B8E6",
                    "#A9DCC9",
                    "#F2D5A7",
                    "#B7CBE8",
                    "#E6B8AD"
                ],
                borderWidth: 2,
                borderColor: "#FFFFFF"
            }]
        });
    }
}


// ---------- HISTORY CHART ----------

function createHistoryChart() {
    createChart("historyChart", "line", {
        labels: billHistory.map(item => item.month),
        datasets: [{
            label: "Units Consumed (kWh)",
            data: billHistory.map(item => item.units),
            borderColor: "#D99CB7",
            backgroundColor: "rgba(217,156,183,0.18)",
            pointBackgroundColor: "#A9D1EA",
            pointRadius: 4,
            fill: true,
            tension: 0.3
        }]
    });
}


// ---------- SIDEBAR ACTIVE LINK ----------

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", function() {
        document.querySelectorAll(".nav-link").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");
    });
});


// ---------- INITIALIZE WEBSITE ----------

function initializeWebsite() {
    updateDashboard();
    renderHistory();

    element("plannerResults").style.display = "none";
    element("tipDetails").style.display = "none";

    console.log("ElectroTrack loaded successfully!");
}

initializeWebsite();
