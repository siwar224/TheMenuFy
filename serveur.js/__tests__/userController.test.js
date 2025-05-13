const request = require("supertest");
const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { MongoMemoryServer } = require("mongodb-memory-server");
const User = require("../models/User");
const userController = require("../controllers/userController");

require("dotenv").config();

// Setup Express app
const app = express();
app.use(express.json());

// Mock routes for testing
app.post("/api/register", userController.registerUser);
app.post("/api/login", userController.loginUser);
app.get("/api/profile", mockAuth, userController.getProfile);
app.put("/api/user", mockAuth, userController.updateUser);
app.delete("/api/user", mockAuth, userController.deleteUser);
app.post("/api/toggle-2fa", userController.toggle2FA);

// Mock middleware for authenticated routes
function mockAuth(req, res, next) {
  req.user = { id: mockUserId, role: "user" };
  next();
}

let mongod;
let mockUserId;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri, { dbName: "testdb" });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

afterEach(async () => {
  await User.deleteMany();
});

describe("User Controller", () => {
  it("should register a new user", async () => {
    const res = await request(app).post("/api/register").send({
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      password: "test1234",
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.message).toBe("User registered successfully!");
  });

  it("should not register an existing user", async () => {
    await new User({ firstName: "Test", lastName: "User", email: "test@test.com", password: "1234" }).save();

    const res = await request(app).post("/api/register").send({
      firstName: "Test",
      lastName: "User",
      email: "test@test.com",
      password: "1234",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Email already exists.");
  });

  it("should login a user with correct credentials", async () => {
    const user = await new User({ firstName: "Jane", lastName: "Doe", email: "jane@example.com", password: "pass1234" }).save();
    mockUserId = user._id;

    const res = await request(app).post("/api/login").send({
      email: "jane@example.com",
      password: "pass1234",
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("token");
    expect(res.body.user.email).toBe("jane@example.com");
  });

  it("should return profile for authenticated user", async () => {
    const user = await new User({ firstName: "John", lastName: "Smith", email: "johnsmith@example.com", password: "pass1234" }).save();
    mockUserId = user._id;

    const res = await request(app).get("/api/profile");

    expect(res.statusCode).toBe(200);
    expect(res.body.email).toBe("johnsmith@example.com");
  });

  it("should update profile picture with valid base64 image", async () => {
    const user = await new User({ firstName: "Pic", lastName: "Ture", email: "pic@example.com", password: "pass1234" }).save();
    mockUserId = user._id;

    const base64Image = "data:image/png;base64," + Buffer.from("test").toString("base64");

    const res = await request(app).put("/api/user").send({
      profilePic: base64Image,
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.profilePic).toContain("data:image/png;base64");
  });

  it("should reject large profile pictures", async () => {
    const user = await new User({ firstName: "Big", lastName: "Image", email: "big@example.com", password: "pass1234" }).save();
    mockUserId = user._id;

    const bigImage = "data:image/png;base64," + Buffer.alloc(600 * 1024).toString("base64");

    const res = await request(app).put("/api/user").send({ profilePic: bigImage });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toContain("trop grande");
  });

  it("should delete a user", async () => {
    const user = await new User({ firstName: "Delete", lastName: "Me", email: "delete@me.com", password: "pass1234" }).save();
    mockUserId = user._id;

    const res = await request(app).delete("/api/user");

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("User deleted successfully");
  });

  it("should toggle 2FA", async () => {
    const user = await new User({ firstName: "Two", lastName: "Factor", email: "2fa@me.com", password: "pass1234" }).save();

    const res = await request(app).post("/api/toggle-2fa").send({
      userId: user._id,
      enabled: true,
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.twoFactorEnabled).toBe(true);
  });
});
 