const express = require("express");
const app = express();
require("dotenv").config();
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("express-async-errors");
global.StatusCodes = require("http-status-codes").StatusCodes;

const { ConnectDatabase } = require("./database/databaseConnector");

const booksRouter = require("./routes/bookRoutes");
const bookCategoryRouter = require("./routes/bookCategoryRoutes");
const booksRouterLimitSkip = require("./routes/bookRoutesLimitSkip");
const booksRouterRecentBooks = require("./routes/booksRoutesRecentBooks");
const booksRouterFeaturedBooks = require("./routes/booksRoutesFeatured");
const requestBookRouter = require("./routes/requestBooksRoute");
const popularBooksRouter = require("./routes/popularBooksRoutes");
const mostVisitedBooksRouter = require("./routes/mostVisitedBooksRoutes");

const userRouter = require("./routes/usersRoute");

const CheckBookReturnRouter = require("./routes/checkBookReturn");

const signUpRouter = require("./routes/signUpRoute");
const loginRouter = require("./routes/loginRoutes");
const logoutRouter = require("./routes/logoutRoute");
const forgotpasswordRouter = require("./routes/forgotpassword");

const filterRouter = require("./routes/filterRoutes");

const adminHomePageInfoRouter = require("./routes/adminHomePageInfoRoute");

const CustomError = require("./errorHandler/CustomError");
const PageNotFound = require("./errorHandler/PageNotFound");

// Trust reverse proxy (Render / Vercel / Railway) for secure cookies & headers
app.set("trust proxy", 1);

// For receiving httpOnly cookies (supports comma-separated origins in production)
const rawCorsOrigin = process.env.CORS_ORIGIN || "http://localhost:5173";
const allowedOrigins = rawCorsOrigin
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    credentials: true,
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalizedOrigin = origin.replace(/\/+$/, "");
      if (allowedOrigins.includes("*") || allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy blocked origin: ${origin}`));
    },
  })
);

app.use(cookieParser());

// Parse Form data in JSON Format
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// making uploads folder globally accessable through static routing
const path = require("path");
// const { cookie } = require('express/lib/response')
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Middlewares
const verifyToken = require("./middleware/verifyToken");
const adminAuthorization = require("./middleware/adminAuth");

// ROUTES
app.use("/api/v1/signup", signUpRouter);
app.use("/api/v1/login", loginRouter);

app.use("/api/v1/logout", verifyToken, logoutRouter);
app.use("/api/v1/forgotpassword", forgotpasswordRouter);

// Filter Books
app.use("/api/v1/filter", filterRouter);

// ALL BOOKS CRUD (Dynamic Middleware Setup on API Endpoints)
app.use("/api/v1/books", booksRouter);

// Fetches all Categories of Books
app.use("/api/v1/book_category", bookCategoryRouter);

// Limit() and Skip() & Pagination
app.use("/api/v1/book", booksRouterLimitSkip);

app.use("/api/v1/recentBooks", booksRouterRecentBooks);
app.use("/api/v1/featuredBooks", booksRouterFeaturedBooks);
app.use("/api/v1/requestBooks", verifyToken, requestBookRouter);
app.use("/api/v1/popularBooks", popularBooksRouter);
app.use("/api/v1/mostVisitedBooks", mostVisitedBooksRouter);

// User Routes
app.use("/api/v1/users", verifyToken, userRouter);

// handles if book not returned then automate CHARGES FINE
app.use("/api/v1/checkbookreturn", CheckBookReturnRouter);

// Admin Home page Infos
app.use(
  "/api/v1/adminHomePageInfo",
  verifyToken,
  adminAuthorization,
  adminHomePageInfoRouter
);

// Update Users Email - ADMIN
const UpdateUserEmailRouter = require("./routes/updateUserEmailRoute");
app.use(
  "/api/v1/updateUserEmail",
  verifyToken,
  adminAuthorization,
  UpdateUserEmailRouter
);

// Fetch Similar Books
const SimilarBooksRouter = require("./routes/similarBooksRouter");
app.use("/api/v1/similarBooks", SimilarBooksRouter);

// Fetch RECOMMENDED books
const recommendedBooksRouter = require("./routes/recommendBooksRouter");
app.use("/api/v1/recommendedBooks", verifyToken, recommendedBooksRouter);

//---------------- RECOMMENDATION ALGO TESTING --------------------------
const { algoTest } = require("./controller/bookRecommendationAlgorithm");
app.get("/api/algotest", algoTest);

// Query Db
const QueryRouter = require("./utils/MongoDbQuery");
app.use("/api/v1/query", QueryRouter);

// Health check endpoints for Render
app.get("/", (req, res) => {
  res.status(200).json({ success: true, status: "ok", service: "library-backend" });
});

app.get("/health", (req, res) => {
  res.status(200).json({ success: true, status: "healthy" });
});

app.use(CustomError);
app.use(PageNotFound);

// Server
const port = process.env.PORT || process.env.CONNECTION_PORT || 5000;
const InitiateServer = async () => {
  try {
    await ConnectDatabase(process.env.CONNECTION_URL);
    console.log("Connected to Database Successfully");
    app.listen(port, () =>
      console.log(`server started at port ${port} . . . `)
    );
  } catch (error) {
    console.error("ERROR IN SERVER:", error.message);
    process.exit(1);
  }
};

InitiateServer();
