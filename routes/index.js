const express = require('express');
const router = express.Router();
const Registration = require('../models/Registration');

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: '活动报名' });
});

/* GET registration list page. */
router.get('/registrations', async (req, res, next) => {
  try {
    const allRegistrations = await Registration.find({});

    const groupedPaidRegistrations = {};
    const groupedUnpaidRegistrations = {};

    allRegistrations.forEach(reg => {
      const activityName = reg.activity; // Assuming reg.activity holds the activity code like 'activity1'

      if (!groupedPaidRegistrations[activityName]) {
        groupedPaidRegistrations[activityName] = [];
      }
      if (!groupedUnpaidRegistrations[activityName]) {
        groupedUnpaidRegistrations[activityName] = [];
      }

      if (reg.paymentStatus === 'completed') {
        groupedPaidRegistrations[activityName].push(reg);
      } else {
        groupedUnpaidRegistrations[activityName].push(reg);
      }
    });

    res.render('registrations', {
      title: '报名列表',
      groupedPaid: groupedPaidRegistrations,
      groupedUnpaid: groupedUnpaidRegistrations
    });
  } catch (err) {
    console.error('Error fetching registrations:', err);
    next(err);
  }
});

router.get('/payments', async (req, res, next) => {
  try {
    const paidRegistrations = await Registration.find({ paymentStatus: 'completed' }).sort({ createdAt: -1 });
    const totalAmount = paidRegistrations.length * 0.01; // Assuming each payment is 0.01
    res.render('payments', { 
      title: '收款明细', 
      payments: paidRegistrations, 
      totalAmount: totalAmount.toFixed(2) 
    });
  } catch (err) {
    console.error('Error fetching payments:', err);
    next(err);
  }
});

/* GET refund page. */
router.get('/refund', async (req, res, next) => {
  try {
    const paidRegistrations = await Registration.find({ paymentStatus: 'completed' }).sort({ createdAt: -1 });
    res.render('refund', { 
      title: '申请退款', 
      registrations: paidRegistrations
    });
  } catch (err) {
    console.error('Error fetching paid registrations for refund:', err);
    next(err);
  }
});

const axios = require('axios');
const crypto = require('crypto');

/* POST to handle refund */
router.post('/refund/:id', async (req, res, next) => {
    console.log('<----');
  try {
    const registration = await Registration.findById(req.params.id);
    if (!registration) {
      return res.status(404).send('Registration not found');
    }

    const params = {
      pid: process.env.ZPAY_PID,
      out_trade_no: registration.out_trade_no,
      money: registration.money.toString(),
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
    params.key = process.env.ZPAY_KEY;

    console.log(new URLSearchParams(params), '<---new URLSearchParams(params)');
    const response = await axios.post('https://zpayz.cn/api.php?act=refund', new URLSearchParams(params));

    console.log(response, '<----response');
    if (response.data.code === '1') {
      await Registration.findByIdAndUpdate(req.params.id, { paymentStatus: 'refunded' });
      res.redirect('/refund');
    } else {
      // Handle refund failure
      console.error('Refund failed:', response.data.msg);
      res.render('error', { message: `退款失败: ${response.data.msg}` });
    }
  } catch (err) {
    console.error('Error processing refund:', err);
    next(err);
  }
});

module.exports = router;