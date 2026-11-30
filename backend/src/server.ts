import "dotenv/config";
import { app } from "./app.js";
import { connectToDatabase } from "./db";

const PORT = Number(process.env.PORT ?? 3001);
await connectToDatabase();
app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
