const pool = require("../config/db");

class DashboardDao {
  static async getStats() {
    const stats = {};

    // 1. Total Customers (Total Leads)
    const [leadCountResult] = await pool.query("SELECT COUNT(*) as count FROM leads");
    stats.totalCustomers = leadCountResult[0].count;

    // 2. Total services scheduled for today
    const [servicesTodayResult] = await pool.query(
      "SELECT COUNT(*) as count FROM services WHERE DATE(service_date) = CURDATE()"
    );
    stats.totalServicesToday = servicesTodayResult[0].count;

    // 3. Followups scheduled before 2 days of next service date.
    // That means: next_service_date - 2 days = today, which is equivalent to next_service_date = today + 2 days.
    const [followupsResult] = await pool.query(
      "SELECT COUNT(*) as count FROM services WHERE DATE(next_service_date) = DATE_ADD(CURDATE(), INTERVAL 2 DAY)"
    );
    stats.totalFollowupsAfterTwoDays = followupsResult[0].count;

    // Retrieve active followups list (leads whose next_service_date is in exactly 2 days)
    const [followupLeads] = await pool.query(
      `SELECT s.*, l.name as lead_name, l.phone_number, l.address 
       FROM services s 
       JOIN leads l ON s.lead_id = l.id 
       WHERE DATE(s.next_service_date) = DATE_ADD(CURDATE(), INTERVAL 2 DAY)
       ORDER BY s.next_service_date ASC`
    );
    stats.upcomingFollowups = followupLeads;

    return stats;
  }
}

module.exports = DashboardDao;
