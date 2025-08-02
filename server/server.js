import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import poRoutes from "./routes/po.routes.js";
import maintenanceRoutes from "./routes/maintenance.js"; // Maintenance route

dotenv.config();

const app = express();
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());
app.use(morgan("dev"));

app.use("/api/maintenance", maintenanceRoutes);

app.get("/", (_req, res) => res.send("API running"));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/pos", poRoutes);
app.use("/api/maintenance", maintenanceRoutes); //Mounted here

const start = async () => {
  await connectDB(process.env.MONGO_URI);
  app.listen(process.env.PORT, () =>
    console.log(`Server running on http://localhost:${process.env.PORT}`)
  );
};

start();

// to run the project we had to run these cmds on terminal 
// > cd server
// > node scripts/createAdmin.js
// will get o/p in terminal: Admin created: admin@pm.com password: admin123
// after we need to run.
// > npm run dev



















// import express from "express";
// import cors from "cors";
// import morgan from "morgan";
// import dotenv from "dotenv";
// import { connectDB } from "./config/db.js";
// import authRoutes from "./routes/auth.routes.js";
// import userRoutes from "./routes/user.routes.js";
// import poRoutes from "./routes/po.routes.js";
// import maintenanceRoutes from "./routes/maintenance.js"; // mainatance

// dotenv.config();

// const app = express();
// app.use(cors({ origin: "http://localhost:3000" }));
// app.use(express.json());
// app.use(morgan("dev"));

// app.get("/", (_req, res) => res.send("API running"));

// app.use("/api/auth", authRoutes);
// app.use("/api/users", userRoutes);
// app.use("/api/pos", poRoutes);
// app.use("/api/maintenance", maintenanceRoutes);

// const start = async () => {
//   await connectDB(process.env.MONGO_URI);
//   app.listen(process.env.PORT, () =>
//     console.log(`Server running on http://localhost:${process.env.PORT}`)
//   );
// };
// start();


// Admin created: admin@pm.com password: admin123