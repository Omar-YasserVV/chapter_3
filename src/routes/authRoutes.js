import express from "express";
import bycrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../prismaClient.js";

const router = express.Router();
// Register route
router.post("/register", async (req, res) => {
  const { username, password } = req.body;
  const hashedPassword = bycrypt.hashSync(password, 8);
  // console.log(hashedPassword);

  try {
    //Insert user into the database
    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
      },
    });

    //Create a default todo for the new user
    const defaultTodo = `Welcome ${username}! This is your first todo item. Edit or delete it to get started.`;
    await prisma.todo.create({
      data: {
        userId: user.id,
        task: defaultTodo,
      },
    });
    //Create JWT token
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "24h",
    });
    res.json({ token });
  } catch (err) {
    console.log(err.message);
    return res.sendStatus(503);
  }
});
// Login route
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await prisma.user.findUnique({
      where: { username },
    });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check password
    const passwordIsValid = bycrypt.compareSync(password, user.password);
    if (!passwordIsValid) {
      return res.status(401).json({ message: "Invalid password" });
    }

    // Create JWT token
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "24h",
    });
    res.json({ token });
  } catch (err) {
    console.log(err.message);
    res.sendStatus(503);
  }
});

export default router;
