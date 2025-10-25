
const express = require('express');
const router = express.Router();
const Registration = require('../models/Registration');

// This route handles the registration form submission
router.post('/', async (req, res) => {
    try {
        const { name, contact, activity } = req.body;

        // Server-side validation
        if (!name || !contact || !activity) {
            return res.render('error', { message: '所有字段都是必填项。' });
        }

        const newRegistration = new Registration({
            name,
            contact,
            activity
        });
        const savedRegistration = await newRegistration.save();
        res.redirect(`/payment/pay/${savedRegistration._id}`);
    } catch (err) {
        console.error(err);
        res.render('error', { message: '服务器内部错误，请稍后再试。' });
    }
});

module.exports = router;