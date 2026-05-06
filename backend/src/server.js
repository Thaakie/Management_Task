const app = require("./app");
const initDb = require("./config/initDb");

const port = Number(process.env.PORT) || 3000;

// Initialize Database and then start server
initDb().then(() => {
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
});
