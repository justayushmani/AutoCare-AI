
import express from "express";

import {
    createContact,
    getContactByPhone,
    updateContact
} from "../services/contactService.js";

const router = express.Router();

// Create vehicle owner
router.post("/", async (req, res) => {
    try {
        const { phone_number } = req.body;

        if (!phone_number || typeof phone_number !== "string") {
            return res.status(400).json({
                success: false,
                message: "Valid phone_number is required"
            });
        }

        const contact = await createContact(req.body);

        res.status(201).json({
            success: true,
            message: "Contact created successfully",
            data: contact
        });

    } catch (error) {
        console.error(
            "Create contact error:",
            error.response?.data || error.message
        );

        res.status(error.response?.status || 500).json({
            success: false,
            message: "Unable to create contact",
            error: error.response?.data || error.message
        });
    }
});

// Find contact using phone number
router.get("/:phone", async (req, res) => {
    try {
        const contact = await getContactByPhone(
            req.params.phone
        );

        res.json({
            success: true,
            data: contact
        });

    } catch (error) {
        console.error(
            "Get contact error:",
            error.response?.data || error.message
        );

        res.status(error.response?.status || 500).json({
            success: false,
            message: "Unable to retrieve contact"
        });
    }
});

// Update contact using Kipps contact ID
router.patch("/:id", async (req, res) => {
    try {
        const contact = await updateContact(
            req.params.id,
            req.body
        );

        res.json({
            success: true,
            message: "Contact updated successfully",
            data: contact
        });

    } catch (error) {
        console.error(
            "Update contact error:",
            error.response?.data || error.message
        );

        res.status(error.response?.status || 500).json({
            success: false,
            message: "Unable to update contact"
        });
    }
});

export default router;
