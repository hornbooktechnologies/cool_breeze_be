const LeadDao = require("../dao/LeadDao");
const ServiceDao = require("../dao/ServiceDao");

exports.getAllLeads = async (req, res) => {
  try {
    const leads = await LeadDao.getAll();
    res.status(200).json(leads);
  } catch (error) {
    console.error("Error fetching leads:", error);
    res.status(500).json({ message: "Error fetching leads", error: error.message });
  }
};

exports.getLeadById = async (req, res) => {
  try {
    const { id } = req.params;
    const lead = await LeadDao.getById(id);
    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }
    const services = await ServiceDao.getByLeadId(id);
    res.status(200).json({ ...lead, services });
  } catch (error) {
    console.error("Error fetching lead:", error);
    res.status(500).json({ message: "Error fetching lead", error: error.message });
  }
};

exports.createLead = async (req, res) => {
  try {
    const { name, phone_number, address, requirement, service_date, next_service_date, service_description } = req.body;

    if (!name || !phone_number || !address) {
      return res.status(400).json({ message: "Name, phone number, and address are required" });
    }

    const leadId = await LeadDao.create({ name, phone_number, address, requirement });

    // If initial service details are provided, create an initial service record
    if (service_date && next_service_date && service_description) {
      await ServiceDao.create({
        lead_id: leadId,
        service_date,
        next_service_date,
        description: service_description,
      });
    }

    res.status(201).json({ message: "Lead created successfully", leadId });
  } catch (error) {
    console.error("Error creating lead:", error);
    res.status(500).json({ message: "Error creating lead", error: error.message });
  }
};

exports.addService = async (req, res) => {
  try {
    const { id } = req.params;
    const { service_date, next_service_date, description } = req.body;

    if (!service_date || !next_service_date || !description) {
      return res.status(400).json({ message: "All service fields are required" });
    }

    const serviceId = await ServiceDao.create({
      lead_id: id,
      service_date,
      next_service_date,
      description,
    });

    res.status(201).json({ message: "Service added successfully", serviceId });
  } catch (error) {
    console.error("Error adding service:", error);
    res.status(500).json({ message: "Error adding service", error: error.message });
  }
};

exports.deleteLead = async (req, res) => {
  try {
    const { id } = req.params;
    await LeadDao.delete(id);
    res.status(200).json({ message: "Lead deleted successfully" });
  } catch (error) {
    console.error("Error deleting lead:", error);
    res.status(500).json({ message: "Error deleting lead", error: error.message });
  }
};

exports.deleteService = async (req, res) => {
  try {
    const { serviceId } = req.params;
    await ServiceDao.delete(serviceId);
    res.status(200).json({ message: "Service history deleted successfully" });
  } catch (error) {
    console.error("Error deleting service history:", error);
    res.status(500).json({ message: "Error deleting service", error: error.message });
  }
};
