const DashboardDao = require("../dao/DashboardDao");

exports.getStats = async (req, res) => {
  try {
    const stats = await DashboardDao.getStats();
    res.status(200).json(stats);
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({ message: "Error fetching dashboard stats", error: error.message });
  }
};
