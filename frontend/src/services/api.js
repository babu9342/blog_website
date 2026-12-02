
import axios from "axios";

const rawApiUrl=(
    import.meta.env.VITE_API_URL || "https://blog-website-tle9.onrender.com/api"
).replace(/\/+$/,"");

const api=axios.create({
    baseURL:rawApiUrl.endsWith("/api") ? rawApiUrl : `${rawApiUrl}/api`
});

export default api;
