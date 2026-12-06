
// ElectroTrack - Netlify Backend Function

function sendResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type"
        }
    });
}

export default async (request, context) => {

    // Allow browser requests
    if (request.method === "OPTIONS") {
        return sendResponse({ success: true });
    }

    // Test whether the backend is running
    if (request.method === "GET") {
        return sendResponse({
            success: true,
            message: "ElectroTrack backend is running!"
        });
    }

    if (request.method !== "POST") {
        return sendResponse({
            success: false,
            message: "Method not allowed."
        }, 405);
    }

    try {
        const data = await request.json();
        const action = data.action || "calculate";

        // Calculate an electricity bill from units
        if (action === "calculate") {
            const units = Number(data.units);
            const rate = Number(data.rate ?? 65);

            if (!Number.isFinite(units) || units < 0 ||
                !Number.isFinite(rate) || rate < 0) {
                return sendResponse({
                    success: false,
                    message: "Please enter valid units and rate."
                }, 400);
            }

            return sendResponse({
                success: true,
                units: units,
                rate: rate,
                bill: units * rate
            });
        }

        // Calculate appliance electricity consumption
        if (action === "consumption") {
            const appliances = data.appliances;
            const days = Number(data.days ?? 30);
            const rate = Number(data.rate ?? 65);

            if (!Array.isArray(appliances) ||
                !Number.isFinite(days) || days <= 0 ||
                !Number.isFinite(rate) || rate < 0) {
                return sendResponse({
                    success: false,
                    message: "Please provide valid appliance data."
                }, 400);
            }

            let totalDailyUnits = 0;

            const breakdown = appliances.map(appliance => {
                const watts = Number(appliance.watts);
                const quantity = Number(appliance.quantity);
                const hours = Number(appliance.hours);

                if (
                    !Number.isFinite(watts) || watts < 0 ||
                    !Number.isFinite(quantity) || quantity < 0 ||
                    !Number.isFinite(hours) || hours < 0
                ) {
                    throw new Error("Invalid appliance values.");
                }

                const dailyUnits =
                    (watts * quantity * hours) / 1000;

                const monthlyUnits = dailyUnits * days;

                totalDailyUnits += dailyUnits;

                return {
                    name: appliance.name || "Appliance",
                    dailyUnits: dailyUnits,
                    monthlyUnits: monthlyUnits
                };
            });

            const totalUnits = totalDailyUnits * days;

            return sendResponse({
                success: true,
                breakdown: breakdown,
                dailyUnits: totalDailyUnits,
                totalUnits: totalUnits,
                estimatedBill: totalUnits * rate,
                rate: rate
            });
        }

        return sendResponse({
            success: false,
            message: "Unknown action."
        }, 400);

    } catch (error) {
        return sendResponse({
            success: false,
            message: error.message || "Something went wrong."
        }, 400);
    }
};
