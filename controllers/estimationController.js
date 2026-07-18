const EstimationDao = require("../dao/EstimationDao");
const { generateEstimationPdf } = require("../utils/pdfGenerator");

exports.getAllEstimations = async (req, res) => {
  try {
    const { type } = req.query; // 'estimation' or 'bill'
    const data = await EstimationDao.getAll(type);
    res.status(200).json(data);
  } catch (error) {
    console.error("Error fetching estimations/bills:", error);
    res.status(500).json({ message: "Error fetching estimations/bills", error: error.message });
  }
};

exports.getEstimationById = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await EstimationDao.getById(id);
    if (!data) {
      return res.status(404).json({ message: "Estimation/Bill not found" });
    }
    res.status(200).json(data);
  } catch (error) {
    console.error("Error fetching estimation details:", error);
    res.status(500).json({ message: "Error fetching estimation", error: error.message });
  }
};

exports.createEstimation = async (req, res) => {
  try {
    const { type, client_name, phone_number, address, requirement, items } = req.body;

    if (!type || !client_name || !phone_number || !address) {
      return res.status(400).json({ message: "Type, client name, phone number, and address are required" });
    }

    // Calculate total cost and each item's cost
    let totalCost = 0;
    const processedItems = (items || []).map((item) => {
      const price = parseFloat(item.price) || 0;
      const quantity = parseInt(item.quantity) || 0;
      const cost = price * quantity;
      totalCost += cost;
      return {
        part_name: item.part_name,
        price,
        quantity,
        unit: item.unit || "Nos",
        cost,
      };
    });

    const estimationId = await EstimationDao.create({
      type,
      client_name,
      phone_number,
      address,
      requirement,
      total_cost: totalCost,
      items: processedItems,
    });

    res.status(201).json({
      message: `${type.charAt(0).toUpperCase() + type.slice(1)} created successfully`,
      id: estimationId,
      total_cost: totalCost,
    });
  } catch (error) {
    console.error("Error creating estimation:", error);
    res.status(500).json({ message: "Error creating estimation/bill", error: error.message });
  }
};

exports.updateEstimation = async (req, res) => {
  try {
    const { id } = req.params;
    const { client_name, phone_number, address, requirement, items } = req.body;

    if (!client_name || !phone_number || !address) {
      return res.status(400).json({ message: "Client name, phone number, and address are required" });
    }

    // Calculate new total cost
    let totalCost = 0;
    const processedItems = (items || []).map((item) => {
      const price = parseFloat(item.price) || 0;
      const quantity = parseInt(item.quantity) || 0;
      const cost = price * quantity;
      totalCost += cost;
      return {
        part_name: item.part_name,
        price,
        quantity,
        unit: item.unit || "Nos",
        cost,
      };
    });

    await EstimationDao.update(id, {
      client_name,
      phone_number,
      address,
      requirement,
      total_cost: totalCost,
      items: processedItems,
    });

    res.status(200).json({
      message: "Updated successfully",
      id,
      total_cost: totalCost,
    });
  } catch (error) {
    console.error("Error updating estimation/bill:", error);
    res.status(500).json({ message: "Error updating record", error: error.message });
  }
};

exports.downloadPdf = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await EstimationDao.getById(id);
    if (!data) {
      return res.status(404).json({ message: "Estimation/Bill not found" });
    }

    const pdfDoc = generateEstimationPdf(data);
    const buffer = await pdfDoc.getBuffer();

    // Set Response Headers for PDF download
    const filename = `${data.type}_#EST-${data.id}.pdf`;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", buffer.length);

    res.end(buffer);
  } catch (error) {
    console.error("Error generating PDF:", error);
    res.status(500).json({ message: "Error generating PDF", error: error.message });
  }
};

exports.deleteEstimation = async (req, res) => {
  try {
    const { id } = req.params;
    await EstimationDao.delete(id);
    res.status(200).json({ message: "Deleted successfully" });
  } catch (error) {
    console.error("Error deleting estimation:", error);
    res.status(500).json({ message: "Error deleting record", error: error.message });
  }
};
