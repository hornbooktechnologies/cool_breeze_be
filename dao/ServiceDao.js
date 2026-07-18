const pool = require("../config/db");

class ServiceDao {
  static async getByLeadId(leadId) {
    const [rows] = await pool.query(
      "SELECT * FROM services WHERE lead_id = ? ORDER BY service_date DESC, id DESC",
      [leadId]
    );
    return rows;
  }

  static async create(serviceData) {
    const { lead_id, service_date, next_service_date, description } = serviceData;
    const [result] = await pool.query(
      "INSERT INTO services (lead_id, service_date, next_service_date, description) VALUES (?, ?, ?, ?)",
      [lead_id, service_date, next_service_date, description]
    );
    return result.insertId;
  }

  static async delete(id) {
    await pool.query("DELETE FROM services WHERE id = ?", [id]);
    return true;
  }
}

module.exports = ServiceDao;
