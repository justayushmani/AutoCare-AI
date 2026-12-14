
import axios from "axios";

const kipps = axios.create({
    baseURL: process.env.KIPPS_BASE_URL,
    headers: {
        Authorization: `Api-Key ${process.env.KIPPS_API_KEY}`,
        "Content-Type": "application/json"
    },
    timeout: 15000
});

export default kipps;
