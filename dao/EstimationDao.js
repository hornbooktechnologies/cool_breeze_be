const pool = require("../config/db");

class EstimationDao {
  static async getAll(type) {
    let query = "SELECT * FROM estimations_bills";
    const params = [];
    if (type) {
      query += " WHERE type = ?";
      params.push(type);
    }
    query += " ORDER BY created_at DESC";
    const [rows] = await pool.query(query, params);
    return rows;
  }

  static async getById(id) {
    const [rows] = await pool.query("SELECT * FROM estimations_bills WHERE id = ?", [id]);
    if (rows.length === 0) return null;

    const [items] = await pool.query("SELECT * FROM estimation_items WHERE estimation_id = ?", [id]);
    return {
      ...rows[0],
      items,
    };
  }

  static async create(data) {
    const { type, client_name, phone_number, address, requirement, total_cost, items } = data;
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [estResult] = await connection.query(
        "INSERT INTO estimations_bills (type, client_name, phone_number, address, requirement, total_cost) VALUES (?, ?, ?, ?, ?, ?)",
        [type, client_name, phone_number, address, requirement, total_cost]
      );
      const estimationId = estResult.insertId;

      if (items && items.length > 0) {
        for (const item of items) {
          const { part_name, price, quantity, unit, cost } = item;
          await connection.query(
            "INSERT INTO estimation_items (estimation_id, part_name, price, quantity, unit, cost) VALUES (?, ?, ?, ?, ?, ?)",
            [estimationId, part_name, price, quantity, unit || "Nos", cost]
          );
        }
      }

      await connection.commit();
      return estimationId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async update(id, data) {
    const { client_name, phone_number, address, requirement, total_cost, items } = data;
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Update parent record
      await connection.query(
        "UPDATE estimations_bills SET client_name = ?, phone_number = ?, address = ?, requirement = ?, total_cost = ? WHERE id = ?",
        [client_name, phone_number, address, requirement, total_cost, id]
      );

      // Clear old items
      await connection.query("DELETE FROM estimation_items WHERE estimation_id = ?", [id]);

      // Insert new items
      if (items && items.length > 0) {
        for (const item of items) {
          const { part_name, price, quantity, unit, cost } = item;
          await connection.query(
            "INSERT INTO estimation_items (estimation_id, part_name, price, quantity, unit, cost) VALUES (?, ?, ?, ?, ?, ?)",
            [id, part_name, price, quantity, unit || "Nos", cost]
          );
        }
      }

      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async delete(id) {
    await pool.query("DELETE FROM estimations_bills WHERE id = ?", [id]);
    return true;
  }
}

module.exports = EstimationDao;
