require("dotenv").config();
const config = require("./src/config");
const { initStore } = require("./src/store");
const { createApp } = require("./src/app");

initStore()
  .then((store) => {
    const app = createApp();
    app.listen(config.port, () => {
      console.log(`CodeMentor AI API on http://localhost:${config.port}  (store: ${store.kind})`);
      if (store.kind === "memory") console.log("No MONGODB_URI set — using the in-memory store (data resets on restart unless DATA_FILE is set).");
    });
  })
  .catch((err) => {
    console.error("Failed to start:", err.message);
    process.exit(1);
  });
