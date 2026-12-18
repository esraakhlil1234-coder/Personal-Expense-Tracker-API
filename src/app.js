require('dotenv').config();

const express = require('express');
const connectDB = require('./db/mongoose');
const userRouter = require('./routers/user');
const expenseRouter = require('./routers/expense');

const app = express();
const port = process.env.PORT || 3000;
app.use(express.json());
app.use(userRouter);
app.use(expenseRouter);

app.get('/', (req, res) => {
  res.send({ message: 'Personal Expense Tracker API is running' });
});

async function start() {
  try {
    await connectDB();
    app.listen(port, () => {
      console.log(`Server is running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error('Failed to start application:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  start();
}

module.exports = app;
