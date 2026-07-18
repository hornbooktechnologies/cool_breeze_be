const express = require("express");
const router = express.Router();
const estimationController = require("../controllers/estimationController");

router.get("/", estimationController.getAllEstimations);
router.post("/", estimationController.createEstimation);
router.get("/:id", estimationController.getEstimationById);
router.put("/:id", estimationController.updateEstimation);
router.delete("/:id", estimationController.deleteEstimation);

// PDF generation endpoint
router.get("/:id/pdf", estimationController.downloadPdf);

module.exports = router;
