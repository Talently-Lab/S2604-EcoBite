import express from "express";
import dotenv from "dotenv"
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./src/routes/auth.routes.js"
import { requireAuth } from "./src/middleware/requireAuth.js";
import restaurantRoutes from "./src/routes/restaurant.routes.js";
import productRoutes from "./src/routes/product.routes.js";
import orderRoutes from "./src/routes/order.routes.js";
import adminRoutes from "./src/routes/admin.routes.js";
import transportRoutes from "./src/routes/transport.routes.js";
import userRoutes from "./src/routes/user.routes.js";
dotenv.config()

const app = express();
const PORT = process.env.PORT || 3000;
const frontendUrl = process.env.FRONTEND_URL?.replace(/\/$/, "");

app.use(cors({
  origin: frontendUrl,
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

app.use("/auth", authRoutes);
app.use("/restaurants", restaurantRoutes);
app.use("/products", productRoutes);
app.use("/orders", orderRoutes);
app.use("/admin", adminRoutes);
app.use("/transports", transportRoutes);
app.use("/users", userRoutes);
app.get("/", (req, res) =>{
  res.json({
    message: "Ecobite V1 API",
    user: req.user
  })
})

app.listen(PORT, ()=>{
  console.log(`Server running on http://localhost:${PORT}`);
})