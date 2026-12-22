
import express from "express";
import apiAuth from "../middleware/apiAuth.js";

import {
  createContact,
  getContactByPhone,
  listContacts,
  updateContact
} from "../services/contactService.js";

const router = express.Router();

router.use(apiAuth);

// Helper to handle different Kipps API response formats
const getContactData = (response) => {
  return response?.data?.data ?? response?.data ?? response;
};

const normalizeTags = (tags = []) => {
  return (Array.isArray(tags) ? tags : [])
    .map((tag) => (typeof tag === "string" ? tag : tag?.name))
    .filter(Boolean);
};

// GET: List customers from Kipps.AI Contacts
router.get("/", async (req, res) => {
  try {
    const { page, search } = req.query;
    const params = {};
    if (page) params.page = page;
    if (search) params.search = search;

    const response = await listContacts(params);
    const items = Array.isArray(response?.results)
      ? response.results
      : Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : [];

    const customers = items.map((contact) => {
      const fields = contact.custom_fields || {};
      return {
        id: contact.id,
        first_name: contact.first_name || "",
        last_name: contact.last_name || "",
        name: `${contact.first_name || ""} ${contact.last_name || ""}`.trim() || "Unnamed",
        phone_number: contact.phone_number || "",
        email: contact.email || "",
        vehicle_model: fields["Vehicle Model"] || "",
        vehicle_number: fields["Vehicle Number"] || "",
        current_km: fields["Current KM"] ?? null,
        appointment_date: fields["Appointment Date"] || "",
        appointment_time: fields["Appointment Time"] || "",
        follow_up_date: fields["Follow-up Date"] || "",
        service_status: fields["Service Status"] || "",
        tags: normalizeTags(contact.tags),
        source: contact.source || "",
        created_at: contact.created_at || null,
        updated_at: contact.updated_at || null
      };
    });

    return res.status(200).json({
      success: true,
      total: response?.count ?? customers.length,
      next: response?.next || null,
      previous: response?.previous || null,
      customers
    });
  } catch (error) {
    console.error("Customer list error:", error.response?.data || error.message);

    return res.status(error.response?.status || 500).json({
      success: false,
      message: "Unable to retrieve customer list"
    });
  }
});

// GET: Find customer and retrieve vehicle details
router.get("/vehicle", async (req, res) => {
  try {
    const { phone_number } = req.query;

    if (!phone_number) {
      return res.status(400).json({
        success: false,
        message: "Phone number is required"
      });
    }

    const response = await getContactByPhone(phone_number);
    const contact = getContactData(response);

    if (!contact || !contact.id) {
      return res.status(200).json({
        success: true,
        found: false,
        message: "Customer not found"
      });
    }

    const fields = contact.custom_fields || {};

    return res.status(200).json({
      success: true,
      found: true,
      customer: {
        name: `${contact.first_name || ""} ${contact.last_name || ""}`.trim(),
        phone_number: contact.phone_number,
        email: contact.email || "",
        vehicle_model: fields["Vehicle Model"] || "",
        vehicle_number: fields["Vehicle Number"] || "",
        current_km: fields["Current KM"] ?? null
      }
    });

  } catch (error) {
    console.error("Customer lookup error:", error.response?.data || error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve customer details"
    });
  }
});

// POST: Save a new customer
router.post("/", async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      phone_number,
      email,
      vehicle_model,
      vehicle_number,
      current_km
    } = req.body;

    if (
      !first_name ||
      !phone_number ||
      !vehicle_model ||
      !vehicle_number ||
      current_km === undefined ||
      current_km === null ||
      current_km === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Required customer or vehicle details are missing"
      });
    }

    const existingResponse = await getContactByPhone(phone_number);
    const existing = getContactData(existingResponse);

    if (existing?.id) {
      return res.status(409).json({
        success: false,
        message: "Customer already exists",
        contact_id: existing.id
      });
    }

    const response = await createContact({
      first_name,
      last_name: last_name || "",
      phone_number,
      email: email || "",
      source: "MANUAL",
      tags: ["New Customer"],
      custom_fields: {
        "Vehicle Model": vehicle_model,
        "Vehicle Number": vehicle_number,
        "Current KM": Number(current_km)
      }
    });

    const contact = getContactData(response);

    return res.status(201).json({
      success: true,
      message: "Customer saved successfully",
      contact_id: contact?.id || null
    });

  } catch (error) {
    console.error("Customer creation error:", error.response?.data || error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to save customer details"
    });
  }
});

// POST: Apply a tag to an existing customer
router.post("/tag", async (req, res) => {
  try {
    const { phone_number, tag_name } = req.body;

    if (!phone_number || !tag_name) {
      return res.status(400).json({
        success: false,
        message: "Phone number and tag name are required"
      });
    }

    const response = await getContactByPhone(phone_number);
    const contact = getContactData(response);

    if (!contact?.id) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    const existingTags = (contact.tags || [])
      .map(tag => typeof tag === "string" ? tag : tag.name)
      .filter(Boolean);

    const tags = [...new Set([...existingTags, tag_name])];

    await updateContact(contact.id, { tags });

    return res.status(200).json({
      success: true,
      message: "Tag applied successfully",
      tags
    });

  } catch (error) {
    console.error("Tag update error:", error.response?.data || error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to apply customer tag"
    });
  }
});

export default router;
