
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');

const helmet = require('helmet');



// ... (other requires)

const app = express();

// Security Middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            ...helmet.contentSecurityPolicy.getDefaultDirectives(),
            "form-action": ["'self'", "https://zpayz.cn/", "https://shangqing-3gwsujmwf0522776-1251220544.tcloudbaseapp.com"],
        },
    },
}));



// EJS setup
app.set('view engine', 'ejs');

// Body-parser middleware
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.log(err));

// Routes
const indexRouter = require('./routes/index');
const registerRouter = require('./routes/register');
const paymentRouter = require('./routes/payment');

app.use('/', indexRouter);
app.use('/register', registerRouter);
app.use('/payment', paymentRouter);



const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});