#include <iostream>
#include <string>
#include <iomanip>
using namespace std;

const int MAX = 50;
const int MAX_RECORDS = 50;

// Appliance structure
struct Appliance
{
    string name;
    double watts;
    int quantity;
    double hours;
};

// Monthly record structure
struct BillRecord
{
    string month;
    double units;
    double bill;
};

// Global arrays
Appliance appliances[MAX];
BillRecord records[MAX_RECORDS];

int applianceCount = 0;
int recordCount = 0;

// =================================
// FUNCTION 1: DAILY CONSUMPTION
// =================================

double dailyConsumption(Appliance a)
{
    return (a.watts * a.quantity * a.hours) / 1000;
}

// =================================
// FUNCTION 2: MONTHLY CONSUMPTION
// =================================

double monthlyConsumption(Appliance a, int days)
{
    return dailyConsumption(a) * days;
}

// =================================
// FUNCTION 3: ADD APPLIANCE
// =================================

void addAppliance()
{
    if (applianceCount >= MAX)
    {
        cout << "\nAppliance limit reached!\n";
        return;
    }

    Appliance a;

    cout << "\nEnter appliance name: ";
    cin >> ws;
    getline(cin, a.name);

    cout << "Enter appliance wattage: ";
    cin >> a.watts;

    cout << "Enter quantity: ";
    cin >> a.quantity;

    cout << "Enter daily usage hours: ";
    cin >> a.hours;

    if (a.watts <= 0 || a.quantity <= 0 ||
        a.hours < 0 || a.hours > 24)
    {
        cout << "\nInvalid information! Appliance not added.\n";
        return;
    }

    appliances[applianceCount] = a;
    applianceCount++;

    cout << "\nAppliance added successfully!\n";
}

// =================================
// FUNCTION 4: DISPLAY APPLIANCES
// =================================

void displayAppliances()
{
    if (applianceCount == 0)
    {
        cout << "\nNo appliances added yet.\n";
        return;
    }

    cout << "\n========== APPLIANCE LIST ==========\n";

    for (int i = 0; i < applianceCount; i++)
    {
        cout << "\n" << i + 1 << ". " << appliances[i].name;
        cout << "\nWattage: " << appliances[i].watts << " W";
        cout << "\nQuantity: " << appliances[i].quantity;
        cout << "\nDaily Hours: " << appliances[i].hours;
        cout << "\nDaily Consumption: "
             << dailyConsumption(appliances[i]) << " kWh\n";
    }
}

// =================================
// FUNCTION 5: UPDATE APPLIANCE
// =================================

void updateAppliance()
{
    displayAppliances();

    if (applianceCount == 0)
        return;

    int choice;

    cout << "\nEnter appliance number to update: ";
    cin >> choice;

    if (choice < 1 || choice > applianceCount)
    {
        cout << "\nInvalid appliance number!\n";
        return;
    }

    Appliance &a = appliances[choice - 1];

    cout << "Enter new wattage: ";
    cin >> a.watts;

    cout << "Enter new quantity: ";
    cin >> a.quantity;

    cout << "Enter new daily hours: ";
    cin >> a.hours;

    if (a.watts <= 0 || a.quantity <= 0 ||
        a.hours < 0 || a.hours > 24)
    {
        cout << "\nInvalid values! Please update again.\n";
        return;
    }

    cout << "\nAppliance updated successfully!\n";
}

// =================================
// FUNCTION 6: DELETE APPLIANCE
// =================================

void deleteAppliance()
{
    displayAppliances();

    if (applianceCount == 0)
        return;

    int choice;

    cout << "\nEnter appliance number to delete: ";
    cin >> choice;

    if (choice < 1 || choice > applianceCount)
    {
        cout << "\nInvalid choice!\n";
        return;
    }

    for (int i = choice - 1; i < applianceCount - 1; i++)
    {
        appliances[i] = appliances[i + 1];
    }

    applianceCount--;

    cout << "\nAppliance deleted successfully!\n";
}

// =================================
// FUNCTION 7: TOTAL CONSUMPTION
// =================================

void totalConsumption()
{
    if (applianceCount == 0)
    {
        cout << "\nPlease add appliances first.\n";
        return;
    }

    int days;

    cout << "\nEnter billing period in days: ";
    cin >> days;

    if (days <= 0)
    {
        cout << "\nInvalid number of days!\n";
        return;
    }

    double dailyTotal = 0;
    double monthlyTotal = 0;

    cout << "\n========== CONSUMPTION REPORT ==========\n";

    cout << fixed << setprecision(2);

    for (int i = 0; i < applianceCount; i++)
    {
        double daily = dailyConsumption(appliances[i]);
        double monthly = monthlyConsumption(appliances[i], days);

        cout << "\nAppliance: " << appliances[i].name;
        cout << "\nDaily Units: " << daily;
        cout << "\nMonthly Units: " << monthly << "\n";

        dailyTotal += daily;
        monthlyTotal += monthly;
    }

    cout << "\n----------------------------------\n";

    cout << "Total Daily Consumption: "
         << dailyTotal << " units\n";

    cout << "Total Monthly Consumption: "
         << monthlyTotal << " units\n";
}

// =================================
// FUNCTION 8: ELECTRICITY BILL
// =================================

void calculateBill()
{
    if (applianceCount == 0)
    {
        cout << "\nPlease add appliances first.\n";
        return;
    }

    int days;
    double rate;

    cout << "\nEnter billing period in days: ";
    cin >> days;

    cout << "Enter estimated rate per unit (Rs.): ";
    cin >> rate;

    if (days <= 0 || rate < 0)
    {
        cout << "\nInvalid input!\n";
        return;
    }

    double units = 0;

    for (int i = 0; i < applianceCount; i++)
    {
        units += monthlyConsumption(appliances[i], days);
    }

    double bill = units * rate;

    cout << fixed << setprecision(2);

    cout << "\n========== BILL ESTIMATE ==========\n";
    cout << "Total Units: " << units << "\n";
    cout << "Rate Per Unit: Rs. " << rate << "\n";
    cout << "Estimated Bill: Rs. " << bill << "\n";

    cout << "\nNote: This is a basic estimate. Actual bills may include taxes, "
         << "fixed charges and tariff slabs.\n";
}

// =================================
// FUNCTION 9: MONTHLY UNIT LIMIT
// =================================

void monthlyLimit()
{
    if (applianceCount == 0)
    {
        cout << "\nPlease add appliances first.\n";
        return;
    }

    double limit;
    int days;

    cout << "\nEnter your monthly unit limit: ";
    cin >> limit;

    cout << "Enter number of days: ";
    cin >> days;

    if (limit <= 0 || days <= 0)
    {
        cout << "\nInvalid input!\n";
        return;
    }

    double total = 0;

    for (int i = 0; i < applianceCount; i++)
    {
        total += monthlyConsumption(appliances[i], days);
    }

    cout << fixed << setprecision(2);

    cout << "\nDaily Unit Allowance: "
         << limit / days;

    cout << "\nMonthly Consumption: " << total;

    cout << "\nMonthly Limit: " << limit << "\n";

    if (total <= limit)
    {
        cout << "\nYou are within your monthly limit!\n";
        cout << "Remaining Units: " << limit - total << "\n";
    }
    else
    {
        cout << "\nWARNING! Your consumption exceeds the limit.\n";
        cout << "Extra Units: " << total - limit << "\n";
        cout << "Consider reducing unnecessary appliance usage.\n";
    }
}

// =================================
// FUNCTION 10: ENERGY BREAKDOWN
// =================================

void energyBreakdown()
{
    if (applianceCount == 0)
    {
        cout << "\nNo appliances available.\n";
        return;
    }

    double total = 0;

    for (int i = 0; i < applianceCount; i++)
    {
        total += dailyConsumption(appliances[i]);
    }

    if (total == 0)
    {
        cout << "\nNo electricity consumption recorded.\n";
        return;
    }

    cout << "\n========== ENERGY BREAKDOWN ==========\n";

    for (int i = 0; i < applianceCount; i++)
    {
        double units = dailyConsumption(appliances[i]);
        double percentage = (units / total) * 100;

        cout << "\n" << appliances[i].name;
        cout << "\nConsumption: " << units << " units/day";
        cout << "\nUsage Percentage: " << percentage << "%\n";
    }
}

// =================================
// FUNCTION 11: CONSUMPTION CHART
// =================================

void consumptionChart()
{
    if (applianceCount == 0)
    {
        cout << "\nNo data available for chart.\n";
        return;
    }

    cout << "\n========== ENERGY CONSUMPTION CHART ==========\n";

    for (int i = 0; i < applianceCount; i++)
    {
        double units = dailyConsumption(appliances[i]);

        int bars = static_cast<int>(units * 10);

        cout << "\n" << appliances[i].name << " | ";

        for (int j = 0; j < bars; j++)
        {
            cout << "*";
        }

        cout << " " << fixed << setprecision(2)
             << units << " kWh\n";
    }

    cout << "\nEach * represents approximately 0.1 kWh.\n";
}

// =================================
// FUNCTION 12: APPLIANCE COMPARISON
// =================================

void compareAppliances()
{
    if (applianceCount < 2)
    {
        cout << "\nAdd at least two appliances to compare.\n";
        return;
    }

    displayAppliances();

    int first, second;

    cout << "\nEnter first appliance number: ";
    cin >> first;

    cout << "Enter second appliance number: ";
    cin >> second;

    if (first < 1 || first > applianceCount ||
        second < 1 || second > applianceCount ||
        first == second)
    {
        cout << "\nInvalid selection!\n";
        return;
    }

    double a = dailyConsumption(appliances[first - 1]);
    double b = dailyConsumption(appliances[second - 1]);

    cout << "\n========== COMPARISON ==========\n";

    cout << appliances[first - 1].name
         << ": " << a << " units/day\n";

    cout << appliances[second - 1].name
         << ": " << b << " units/day\n";

    if (a > b)
    {
        cout << "\n" << appliances[first - 1].name
             << " consumes more electricity.\n";
    }
    else if (b > a)
    {
        cout << "\n" << appliances[second - 1].name
             << " consumes more electricity.\n";
    }
    else
    {
        cout << "\nBoth consume equal electricity.\n";
    }
}

// =================================
// FUNCTION 13: SAVING SUGGESTIONS
// =================================

void savingTips()
{
    cout << "\n========== ELECTRICITY SAVING GUIDE ==========\n";

    int choice;

    cout << "\n1. High Electricity Bills";
    cout << "\n2. AC and Cooling";
    cout << "\n3. Appliance Consumption";
    cout << "\n4. Lighting and Fans";
    cout << "\n5. Reducing Monthly Costs";

    cout << "\n\nSelect a category: ";
    cin >> choice;

    switch (choice)
    {
        case 1:
            cout << "\n- Monitor your monthly unit consumption.";
            cout << "\n- Identify high-consuming appliances.";
            cout << "\n- Avoid unnecessary electricity usage.\n";
            break;

        case 2:
            cout << "\n- Set AC to a moderate temperature.";
            cout << "\n- Clean AC filters regularly.";
            cout << "\n- Keep doors and windows closed while cooling.\n";
            break;

        case 3:
            cout << "\n- Choose energy-efficient appliances.";
            cout << "\n- Switch off unused appliances.";
            cout << "\n- Check appliance energy ratings.\n";
            break;

        case 4:
            cout << "\n- Use LED lights.";
            cout << "\n- Switch off unnecessary lights and fans.";
            cout << "\n- Use natural daylight when possible.\n";
            break;

        case 5:
            cout << "\n- Set a monthly electricity target.";
            cout << "\n- Compare monthly consumption.";
            cout << "\n- Reduce unnecessary operating hours.\n";
            break;

        default:
            cout << "\nInvalid category!\n";
    }
}

// =================================
// FUNCTION 14: SAVE MONTHLY RECORD
// =================================

void saveRecord()
{
    if (recordCount >= MAX_RECORDS)
    {
        cout << "\nRecord storage limit reached!\n";
        return;
    }

    if (applianceCount == 0)
    {
        cout << "\nAdd appliances before saving a record.\n";
        return;
    }

    int days;
    double rate;

    cout << "\nEnter month name: ";
    cin >> ws;
    getline(cin, records[recordCount].month);

    cout << "Enter billing period in days: ";
    cin >> days;

    cout << "Enter estimated rate per unit: ";
    cin >> rate;

    if (days <= 0 || rate < 0)
    {
        cout << "\nInvalid record information!\n";
        return;
    }

    double total = 0;

    for (int i = 0; i < applianceCount; i++)
    {
        total += monthlyConsumption(appliances[i], days);
    }

    records[recordCount].units = total;
    records[recordCount].bill = total * rate;

    recordCount++;

    cout << "\nMonthly record saved successfully!\n";
}

// =================================
// FUNCTION 15: VIEW BILL HISTORY
// =================================

void billHistory()
{
    if (recordCount == 0)
    {
        cout << "\nNo saved records available.\n";
        return;
    }

    cout << "\n========== MONTHLY BILL HISTORY ==========\n";

    cout << fixed << setprecision(2);

    for (int i = 0; i < recordCount; i++)
    {
        cout << "\nMonth: " << records[i].month;
        cout << "\nUnits: " << records[i].units;
        cout << "\nEstimated Bill: Rs. "
             << records[i].bill << "\n";
    }
}

// =================================
// MAIN FUNCTION
// =================================

int main()
{
    int choice;

    do
    {
        cout << "\n\n====================================";
        cout << "\n          ELECTROTRACK";
        cout << "\n   ELECTRICITY MANAGEMENT SYSTEM";
        cout << "\n====================================";

        cout << "\n\n1. Add Appliance";
        cout << "\n2. View Appliances";
        cout << "\n3. Update Appliance";
        cout << "\n4. Delete Appliance";
        cout << "\n5. Calculate Total Consumption";
        cout << "\n6. Electricity Bill Estimator";
        cout << "\n7. Monthly Unit Limit";
        cout << "\n8. Energy Breakdown";
        cout << "\n9. Consumption Chart";
        cout << "\n10. Compare Appliances";
        cout << "\n11. Electricity Saving Guide";
        cout << "\n12. Save Monthly Record";
        cout << "\n13. View Bill History";
        cout << "\n0. Exit";

        cout << "\n\nEnter your choice: ";
        cin >> choice;

        switch (choice)
        {
            case 1:
                addAppliance();
                break;

            case 2:
                displayAppliances();
                break;

            case 3:
                updateAppliance();
                break;

            case 4:
                deleteAppliance();
                break;

            case 5:
                totalConsumption();
                break;

            case 6:
                calculateBill();
                break;

            case 7:
                monthlyLimit();
                break;

            case 8:
                energyBreakdown();
                break;

            case 9:
                consumptionChart();
                break;

            case 10:
                compareAppliances();
                break;

            case 11:
                savingTips();
                break;

            case 12:
                saveRecord();
                break;

            case 13:
                billHistory();
                break;

            case 0:
                cout << "\nThank you for using ElectroTrack!\n";
                break;

            default:
                cout << "\nInvalid choice! Please try again.\n";
        }

    } while (choice != 0);

    return 0;
}
