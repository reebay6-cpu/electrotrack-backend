
#include <iostream>
#include <cstdlib>
#include "httplib.h"
#include <nlohmann/json.hpp>

using json = nlohmann::json;

// Reuse your original C++ functions and data
// without running its console menu.
#define main electrotrack_console_main
#include "main.cpp"
#undef main

int main()
{
    httplib::Server server;

    // Allow communication with the Netlify website
    server.set_default_headers({
        {"Access-Control-Allow-Origin", "*"},
        {"Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS"},
        {"Access-Control-Allow-Headers", "Content-Type"}
    });

    // Test whether the backend is working
    server.Get("/health", [](const httplib::Request& req,
                             httplib::Response& res)
    {
        res.set_content(
            R"({"status":"ElectroTrack C++ backend is running"})",
            "application/json"
        );
    });

    // Get all appliances
    server.Get("/appliances", [](const httplib::Request& req,
                                 httplib::Response& res)
    {
        json result = json::array();

        for (int i = 0; i < applianceCount; i++)
        {
            result.push_back({
                {"name", appliances[i].name},
                {"watts", appliances[i].watts},
                {"quantity", appliances[i].quantity},
                {"hours", appliances[i].hours},
                {"dailyUnits", dailyConsumption(appliances[i])}
            });
        }

        res.set_content(result.dump(), "application/json");
    });

    // Add a new appliance
    server.Post("/appliances", [](const httplib::Request& req,
                                  httplib::Response& res)
    {
        try
        {
            json data = json::parse(req.body);

            Appliance a;
            a.name = data.at("name").get<string>();
            a.watts = data.at("watts").get<double>();
            a.quantity = data.at("quantity").get<int>();
            a.hours = data.at("hours").get<double>();

            if (a.name.empty() || a.watts <= 0 ||
                a.quantity <= 0 || a.hours < 0 || a.hours > 24)
            {
                res.status = 400;
                res.set_content(
                    R"({"error":"Invalid appliance information"})",
                    "application/json"
                );
                return;
            }

            if (applianceCount >= MAX)
            {
                res.status = 400;
                res.set_content(
                    R"({"error":"Appliance limit reached"})",
                    "application/json"
                );
                return;
            }

            appliances[applianceCount] = a;
            applianceCount++;

            res.set_content(
                R"({"message":"Appliance added successfully"})",
                "application/json"
            );
        }
        catch (...)
        {
            res.status = 400;
            res.set_content(
                R"({"error":"Invalid request data"})",
                "application/json"
            );
        }
    });

    // Calculate electricity consumption and estimated bill
    server.Post("/calculate", [](const httplib::Request& req,
                                 httplib::Response& res)
    {
        try
        {
            json data = json::parse(req.body);

            int days = data.at("days").get<int>();
            double rate = data.at("rate").get<double>();

            if (days <= 0 || rate < 0)
            {
                res.status = 400;
                res.set_content(
                    R"({"error":"Invalid days or rate"})",
                    "application/json"
                );
                return;
            }

            double totalUnits = 0;

            for (int i = 0; i < applianceCount; i++)
            {
                totalUnits += monthlyConsumption(appliances[i], days);
            }

            double bill = totalUnits * rate;

            json result = {
                {"totalUnits", totalUnits},
                {"rate", rate},
                {"estimatedBill", bill}
            };

            res.set_content(result.dump(), "application/json");
        }
        catch (...)
        {
            res.status = 400;
            res.set_content(
                R"({"error":"Invalid request data"})",
                "application/json"
            );
        }
    });

    // Handle browser preflight requests
    server.Options(R"(/.*)", [](const httplib::Request& req,
                                httplib::Response& res)
    {
        res.status = 200;
    });

    // Render provides the port through an environment variable
    const char* portValue = std::getenv("PORT");
    int port = portValue ? std::stoi(portValue) : 8080;

    std::cout << "ElectroTrack backend starting..." << std::endl;

    if (!server.listen("0.0.0.0", port))
    {
        std::cerr << "Server could not start!" << std::endl;
        return 1;
    }

    return 0;
}
