import express from "express";
import prisma from "../prismaClient.js";

const router = express.Router();

//get
router.get("/", async (req, res) => {
  const todos = await prisma.todo.findMany({
    where: { userId: req.userId },
  });

  res.json(todos);
});
// post
router.post("/", async (req, res) => {
  const { task } = req.body;
  const todo = await prisma.todo.create({
    data: {
      userId: req.userId,
      task,
    },
  });

  res.json(todo);
});
// put
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { completed } = req.body;
  const updateTodo = await prisma.todo.update({
    where: { id: parseInt(id), userId: req.userId },
    data: { completed: !!completed },
  });
  res.json(updateTodo);
});
// delete
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  await prisma.todo.delete({
    where: { id: parseInt(id), userId: req.userId },
  });
  res.sendStatus(204);
});

export default router;
