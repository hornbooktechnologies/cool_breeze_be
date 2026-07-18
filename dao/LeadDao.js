const pool = require("../config/db");

class LeadDao {
  static async getAll() {
    const [rows] = await pool.query("SELECT * FROM leads ORDER BY created_at DESC");
    return rows;
  }

  static async getById(id) {
    const [rows] = await pool.query("SELECT * FROM leads WHERE id = ?", [id]);
    return rows[0] || null;
  }

  static async create(leadData) {
    const { name, phone_number, address, requirement } = leadData;
    const [result] = await pool.query(
      "INSERT INTO leads (name, phone_number, address, requirement) VALUES (?, ?, ?, ?)",
      [name, phone_number, address, requirement]
    );
    return result.insertId;
  }

  static async update(id, leadData) {
    const { name, phone_number, address, requirement } = leadData;
    await pool.query(
      "UPDATE leads SET name = ?, phone_number = ?, address = ?, requirement = ? WHERE id = ?",
      [name, phone_number, address, requirement, id]
    );
    return true;
  }

  static async delete(id) {
    await pool.query("DELETE FROM leads WHERE id = ?", [id]);
    return true;
  }
}

module.exports = LeadDao;
