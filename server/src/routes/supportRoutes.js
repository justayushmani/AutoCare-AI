
import express from "express";
import crypto from "crypto";
import apiAuth from "../middleware/apiAuth.js";

const router = express.Router();

router.use(apiAuth);

// Temporary storage for support requests.
// Replace with database storage before production.
const supportRequests = [];

// POST: Create a human-support escalation request
router.post("/escalate", async (req, res) => {
  try {
    const {
      phone_number,
      customer_name,
      reason,
      conversation_summary,
      priority
    } = req.body;

    if (
      !phone_number ||
      !reason ||
      !conversation_summary ||
      !priority
    ) {
      return res.status(400).json({
        success: false,
        message: "Required escalation details are missing"
      });
    }

    const allowedPriorities = ["low", "medium", "high"];

    if (!allowedPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Priority must be low, medium, or high"
      });
    }

    const ticket = {
      ticket_id: `TICKET-${crypto.randomUUID()}`,
      phone_number,
      customer_name: customer_name || "Unknown",
      reason,
      conversation_summary,
      priority,
      status: "Pending",
      created_at: new Date().toISOString()
    };

    supportRequests.push(ticket);

    console.log("New support escalation:", ticket);

    return res.status(201).json({
      success: true,
      message: "Support request created successfully",
      ticket_id: ticket.ticket_id,
      status: ticket.status
    });

  } catch (error) {
    console.error("Escalation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create support request"
    });
  }
});

// GET: View support requests for testing
router.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    total: supportRequests.length,
    requests: supportRequests
  });
});

export default router;
