
import express from "express";
import axios from "axios";

const router = express.Router();

router.get("/kipps", async (req, res) => {
    try {
        const response = await axios.get(
            `${process.env.KIPPS_BASE_URL}/test/`,
            {
                headers: {
                    Authorization:
                        `Api-Key ${process.env.KIPPS_API_KEY}`
                },
                timeout: 15000
            }
        );

        res.json({
            success: true,
            message: "Kipps authentication successful",
            data: response.data
        });

    } catch (error) {
        res.status(error.response?.status || 500).json({
            success: false,
            message: "Kipps authentication failed",
            status: error.response?.status || null
        });
    }
});

export default router;