
const express = require('express');
const router = express.Router();
const axios = require('axios');
const crypto = require('crypto');
const Registration = require('../models/Registration');

router.get('/pay/:id', async (req, res) => {
    try {
        const registration = await Registration.findById(req.params.id);
        if (!registration) {
            return res.status(404).send('Registration not found');
        }
        res.render('pay', { registration });
    } catch (err) {
        console.error(err);
        res.render('error');
    }
});

router.post('/pay/:id', async (req, res) => {
    try {
        const registration = await Registration.findById(req.params.id);
        if (!registration) {
            return res.status(404).send('Registration not found');
        }

        const params = {
            pid: process.env.ZPAY_PID,
            type: 'alipay',
            out_trade_no: registration._id.toString(),
            notify_url: `https://b83589b2a3f7.ngrok-free.app/payment/notify`,
            return_url: `https://b83589b2a3f7.ngrok-free.app/payment/return`,
            name: `Activity Registration - ${registration.name}`,
            money: '0.01',
            sitename: '社交活动在线报名系统'
        };

        const sortedParams = Object.keys(params).sort().reduce(
            (obj, key) => { 
                obj[key] = params[key]; 
                return obj;
            }, 
            {}
        );

        let signStr = '';
        for (const key in sortedParams) {
            signStr += `${key}=${sortedParams[key]}&`;
        }
        signStr = signStr.slice(0, -1) + process.env.ZPAY_KEY;

        const sign = crypto.createHash('md5').update(signStr).digest('hex');
        params.sign = sign;
        params.sign_type = 'MD5';

        const response = await axios.post(`${process.env.ZPAY_API_URL}submit.php`, new URLSearchParams(params));
        res.redirect(response.request.res.responseUrl);
    } catch (err) {
        console.error(err);
        res.render('error');
    }
});

router.post('/payment/notify', async (req, res) => {
    try {
        const params = req.body;
        const sign = params.sign;
        const signType = params.sign_type;

        delete params.sign;
        delete params.sign_type;

        const sortedParams = Object.keys(params).sort().reduce(
            (obj, key) => {
                obj[key] = params[key];
                return obj;
            },
            {}
        );

        let signStr = '';
        for (const key in sortedParams) {
            signStr += `${key}=${sortedParams[key]}&`;
        }
        signStr = signStr.slice(0, -1) + process.env.ZPAY_KEY;

        const calculatedSign = crypto.createHash('md5').update(signStr).digest('hex');

        if (calculatedSign === sign && params.trade_status === 'TRADE_SUCCESS') {
            await Registration.findByIdAndUpdate(params.out_trade_no, { 
                paymentStatus: 'completed',
                out_trade_no: params.out_trade_no,
                money: params.money
            });
            res.send('success');
        } else {
            res.send('fail');
        }
    } catch (err) {
        console.error(err);
        res.status(500).send('fail');
    }
});

router.get('/return', async (req, res) => {
    try {
        const params = req.query;
        const sign = params.sign;

        const paramsToSign = { ...params };
        delete paramsToSign.sign;
        delete paramsToSign.sign_type;

        const sortedParams = Object.keys(paramsToSign).sort().reduce(
            (obj, key) => {
                obj[key] = paramsToSign[key];
                return obj;
            },
            {}
        );

        let signStr = '';
        for (const key in sortedParams) {
            signStr += `${key}=${sortedParams[key]}&`;
        }
        signStr = signStr.slice(0, -1) + process.env.ZPAY_KEY;

        const calculatedSign = crypto.createHash('md5').update(signStr).digest('hex');

        if (calculatedSign === sign && params.trade_status === 'TRADE_SUCCESS') {
            await Registration.findByIdAndUpdate(params.out_trade_no, { 
                paymentStatus: 'completed',
                out_trade_no: params.out_trade_no,
                money: params.money
            });
            res.render('success', { message: '支付成功！' });
        } else {
            res.render('error', { message: '支付验证失败，请联系管理员。' });
        }
    } catch (err) {
        console.error('Error in return URL handler:', err);
        res.render('error', { message: '处理支付结果时发生错误。' });
    }
});

router.get('/payment/status/:id', async (req, res) => {
    try {
        const registration = await Registration.findById(req.params.id);
        if (!registration) {
            return res.status(404).json({ error: 'Registration not found' });
        }
        res.json({ paymentStatus: registration.paymentStatus });
    } catch (err) {
        console.error('Error fetching payment status:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

module.exports = router;