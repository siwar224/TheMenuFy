const authController = require("../controllers/authController");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const axios = require("axios");
const { sendResetEmail } = require("../utils/mailer");
const speakeasy = require("speakeasy");
const QRCode = require("qrcode");

jest.mock("axios");
jest.mock("../models/User");
jest.mock("jsonwebtoken");
jest.mock("../utils/mailer");
jest.mock("speakeasy");
jest.mock("qrcode");

describe("Auth Controller", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("facebookAuth", () => {
    it("should authenticate a user with Facebook", async () => {
      const req = {
        body: {
          access_token: "valid_facebook_token",
        },
      };
      const res = mockResponse();

      axios.get.mockResolvedValue({
        data: {
          id: "fb123",
          name: "John Doe",
          email: "john@example.com",
          picture: { data: { url: "http://image.url" } },
        },
      });

      User.findOne.mockResolvedValue(null); // Simuler utilisateur inexistant
      User.prototype.save = jest.fn().mockResolvedValue();

      jwt.sign.mockReturnValue("mocked_jwt_token");

      await authController.facebookAuth(req, res);

      expect(axios.get).toHaveBeenCalled();
      expect(User.prototype.save).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ token: "mocked_jwt_token" }));
    });
  });

  describe("googleAuth", () => {
    it("should authenticate a user with Google", async () => {
      const req = {
        body: {
          credential: "mocked_google_token",
        },
      };
      const res = mockResponse();

      const fakePayload = {
        email: "john@example.com",
        given_name: "John",
        family_name: "Doe",
        sub: "google123",
      };

      const client = {
        verifyIdToken: jest.fn().mockResolvedValue({
          getPayload: () => fakePayload,
        }),
      };

      authController.__setClientForTest = (mockClient) => {
        authController.__client = mockClient;
      };

      User.findOne.mockResolvedValue(null);
      User.prototype.save = jest.fn().mockResolvedValue();

      jwt.sign.mockReturnValue("google_jwt");

      // Injecter manuellement le mock du client Google
      authController.__client = client;

      await authController.googleAuth(req, res);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ token: "google_jwt" }));
    });
  });

  describe("requestPasswordReset", () => {
    it("should generate reset token and send email", async () => {
      const req = { body: { email: "test@example.com" } };
      const res = mockResponse();

      const userMock = {
        resetToken: "",
        resetTokenExpiry: "",
        save: jest.fn(),
      };

      User.findOne.mockResolvedValue(userMock);
      sendResetEmail.mockResolvedValue();

      await authController.requestPasswordReset(req, res);

      expect(userMock.save).toHaveBeenCalled();
      expect(sendResetEmail).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({ message: "Reset link sent to email" });
    });
  });

  describe("resetPassword", () => {
    it("should reset the user password", async () => {
      const req = {
        body: { token: "valid_token", password: "newPassword123" },
      };
      const res = mockResponse();

      const userMock = {
        password: "",
        resetToken: "valid_token",
        resetTokenExpiry: Date.now() + 3600000,
        save: jest.fn(),
      };

      User.findOne.mockResolvedValue(userMock);

      await authController.resetPassword(req, res);

      expect(userMock.password).toBe("newPassword123");
      expect(userMock.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({ message: "Password successfully reset" });
    });
  });

  describe("setup2FA", () => {
    it("should setup 2FA and return QR code and secret", async () => {
      const req = { user: { id: "user123" } };
      const res = mockResponse();

      const userMock = {
        email: "test@example.com",
        save: jest.fn(),
      };

      User.findById.mockResolvedValue(userMock);

      speakeasy.generateSecret.mockReturnValue({
        base32: "secret_base32",
        otpauth_url: "otpauth://url",
      });

      speakeasy.totp.mockReturnValue("123456");

      QRCode.toDataURL.mockImplementation((url, cb) => cb(null, "mocked_qr_code"));

      await authController.setup2FA(req, res);

      expect(QRCode.toDataURL).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        qrCodeDataUrl: "mocked_qr_code",
        secret: "secret_base32",
        verificationCode: "123456",
      });
    });
  });

  describe("verify2FA", () => {
    it("should verify 2FA successfully", async () => {
      const req = {
        user: { id: "user123" },
        body: { verificationCode: "123456" },
      };
      const res = mockResponse();

      // Simuler la présence du code
      const codes = require("../controllers/authController").__codes || {};
      codes["user123"] = "123456";
      authController.__codes = codes;

      await authController.verify2FA(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ message: "2FA successfully verified!" });
    });

    it("should fail with wrong code", async () => {
      const req = {
        user: { id: "user123" },
        body: { verificationCode: "wrongcode" },
      };
      const res = mockResponse();

      const codes = require("../controllers/authController").__codes || {};
      codes["user123"] = "123456";
      authController.__codes = codes;

      await authController.verify2FA(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid verification code." });
    });
  });
});

// Helper pour mocker `res`
function mockResponse() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}
