
import express from "express";

import {
    getAvailableSlots,
    bookAppointment,
    getAllBookings
} from "../services/bookingService.js";

const router = express.Router();

// Get available slots
router.get("/slots", (req, res) => {
    try {
        const { date } = req.query;

        if (!date) {
            return res.status(400).json({
                success: false,
                message: "Date is required"
            });
        }

        const slots = getAvailableSlots(date);

        res.json({
            success: true,
            date,
            available_slots: slots
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// Book appointment
router.post("/", async (req, res) => {
    try {
        const appointment = await bookAppointment(req.body);

        res.status(201).json({
            success: true,
            message: "Appointment booked successfully",
            data: appointment
        });

    } catch (error) {
        console.error(
            "Booking error:",
            error.response?.data || error.message
        );

        res.status(error.response?.status || 400).json({
            success: false,
            message: error.message
        });
    }
});

// Get all bookings
router.get("/", (req, res) => {
    res.json({
        success: true,
        data: getAllBookings()
    });
});

export default router;
