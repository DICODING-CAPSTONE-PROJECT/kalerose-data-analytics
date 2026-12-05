import { randomBytes, scryptSync } from "node:crypto";
import { readFileSync } from "node:fs";

const password = readFileSync(0, "utf8").replace(/\r?\n$/, "");
if (password.length < 20 || password.length > 512) {
  console.error("Use a strong generated password, 20–512 characters.");
  process.exit(1);
}
const salt = randomBytes(32);
const hash = scryptSync(password, salt, 32, { N: 131072, maxmem: 160 * 1024 * 1024 });
console.log(salt.toString("hex") + ":" + hash.toString("hex"));
