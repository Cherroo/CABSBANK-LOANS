

import crypto from "node:crypto";

const codes = new Map();

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const { action, phone, code } = req.body || {};

    if (!phone || typeof phone !== "string") {
      return res.status(400).json({ message: "Phone required" });
    }

    if (action === "generate") {
      const pin = String(crypto.randomInt(0, 10000)).padStart(4, "0");
      const otp = String(crypto.randomInt(0, 1000000)).padStart(6, "0");

      codes.set(phone, {
        pin,
        otp,
        expires: Date.now() + 5 * 60 * 1000
      });

      return res.status(200).json({
        success: true,
        message: "Demo codes generated. Check the demonstration screen."
      });
    }

    if (action === "verify") {
      const saved = codes.get(phone);

      if (!saved || Date.now() > saved.expires) {
        return res.status(400).json({
          success: false,
          message: "Code expired or unavailable"
        });
      }

      const valid = typeof code === "string" &&
        (crypto.timingSafeEqual(
          Buffer.from(code.padEnd(6, " ")),
          Buffer.from(saved.otp.padEnd(6, " "))
        ) ||
        crypto.timingSafeEqual(
          Buffer.from(code.padEnd(6, " ")),
          Buffer.from(saved.pin.padEnd(6, " "))
        ));

      codes.delete(phone);

      return res.status(200).json({
        success: valid,
        message: valid ? "Demo verification successful" : "Invalid code"
      });
    }

    return res.status(400).json({ message: "Invalid action" });

  } catch {
    return res.status(500).json({
      message: "Server error"
    });
  }
}
