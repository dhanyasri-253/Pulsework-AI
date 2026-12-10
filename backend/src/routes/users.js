import { Router } from "express";

const router = Router();

let users = [
  {
    id: 1,
    name: "Alex",
    email: "alex@gmail.com",
    role: "Admin"
  },
  {
    id: 2,
    name: "Vikram",
    email: "vikram@gmail.com",
    role: "User"
  },
  {
    id: 3,
    name: "Ram",
    email: "ram@gmail.com",
    role: "User"
  }
];

router.get("/", (req, res) => {
  res.json(users);
});
let nextId = 4;

router.post("/", (req, res) => {
  const { name, email, role } = req.body;

  if (!name || !email || !role) {
    return res.status(400).json({
      message: "All fields are required"
    });
  }

  const newUser = {
    id: nextId++,
    name: name,
    email: email,
    role: role
  };

  users.push(newUser);

  res.status(201).json(users);
});
router.delete("/:id", (req, res) => {
  const id = Number(req.params.id);

  const user = users.find((u) => u.id === id);

  if (!user) {
    return res.status(404).json({
      message: "User not found"
    });
  }

  users = users.filter((u) => u.id !== id);

  res.json(users);
});
router.put("/:id", (req, res) => {
  const id = Number(req.params.id);

  const user = users.find((u) => u.id === id);

  if (!user) {
    return res.status(404).json({
      message: "User not found"
    });
  }

  const { name, email, role } = req.body;

  user.name = name ?? user.name;
  user.email = email ?? user.email;
  user.role = role ?? user.role;

  res.json(users);
});
export default router;