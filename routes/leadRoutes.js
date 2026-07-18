const express = require("express");
const router = express.Router();
const leadController = require("../controllers/leadController");

router.get("/", leadController.getAllLeads);
router.post("/", leadController.createLead);
router.get("/:id", leadController.getLeadById);
router.delete("/:id", leadController.deleteLead);

// Service history endpoints
router.post("/:id/services", leadController.addService);
router.delete("/services/:serviceId", leadController.deleteService);

module.exports = router;
