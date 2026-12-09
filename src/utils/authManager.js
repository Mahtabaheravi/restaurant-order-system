// authManager.js
// Login / logout and role checks. app.js uses:
// login, logout, getCurrentUser, isLoggedIn, hasAccess
// NOTE: plain-text passwords are only acceptable in a learning project.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const usersFile = path.join(__dirname, "../data/users.json");

let currentUser = null; // the person who is logged in right now

function readUsers() {
  try {
    return JSON.parse(fs.readFileSync(usersFile, "utf-8"));
  } catch (error) {
    throw new Error("Could not read users.json: " + error.message);
  }
}

export async function login(username, password) {
  if (typeof username !== "string" || typeof password !== "string") {
    return { success: false, message: "Username and password are required" };
  }

  const users = readUsers();
  const user = users.find(
    (u) => u.username === username && u.password === password
  );

  if (!user) {
    return { success: false, message: "Wrong username or password" };
  }

  currentUser = { username: user.username, role: user.role };
  return { success: true, user: currentUser };
}

export function logout() {
  currentUser = null;
}

export function getCurrentUser() {
  return currentUser;
}

export function isLoggedIn() {
  return currentUser !== null;
}

// hasAccess(["manager", "admin"]) -> true only if the logged-in role is in the list
export function hasAccess(allowedRoles) {
  return currentUser !== null && allowedRoles.includes(currentUser.role);
}