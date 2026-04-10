const crypto = require('crypto');
const moment = require('moment');

function sortObject(obj) {
	let sorted = {};
	let str = [];
	let key;
	for (key in obj){
		if (obj.hasOwnProperty(key)) {
		str.push(encodeURIComponent(key));
		}
	}
	str.sort();
    for (key = 0; key < str.length; key++) {
        sorted[str[key]] = encodeURIComponent(obj[str[key]]).replace(/%20/g, "+");
    }
    return sorted;
}

const { Contract, User } = require('../models');
const { sendNotification } = require('../config/socket');
const querystring = require('qs');

const createPaymentUrl = async (req, res) => {
    process.env.TZ = 'Asia/Ho_Chi_Minh';
    
    let date = new Date();
    let createDate = moment(date).format('YYYYMMDDHHmmss');
    
    let ipAddr = req.headers['x-forwarded-for'] ||
        req.connection.remoteAddress ||
        req.socket.remoteAddress ||
        req.connection.socket.remoteAddress;

    let tmnCode = process.env.VNPAY_TMN_CODE;
    let secretKey = process.env.VNPAY_SECRET_KEY;
    let vnpUrl = process.env.VNPAY_URL;
    let returnUrl = process.env.VNPAY_RETURN_URL;
    
    let orderId = req.body.orderId;
    let bankCode = req.body.bankCode;

    // --- Currency Conversion & Validation ---
    const contract = await Contract.findByPk(orderId);
    if (!contract) return res.status(404).json({ message: 'Không tìm thấy hợp đồng.' });
    
    // Convert USD to VND (Tỷ giá 25,400 hoặc theo settings)
    const EXCHANGE_RATE = 25400;
    let amount = Math.round(contract.budget * EXCHANGE_RATE);
    // ----------------------------------------
    
    let locale = req.body.language || 'vn';
    let currCode = 'VND';
    let vnp_Params = {};
    vnp_Params['vnp_Version'] = '2.1.0';
    vnp_Params['vnp_Command'] = 'pay';
    vnp_Params['vnp_TmnCode'] = tmnCode;
    vnp_Params['vnp_Locale'] = locale;
    vnp_Params['vnp_CurrCode'] = currCode;
    vnp_Params['vnp_TxnRef'] = orderId;
    vnp_Params['vnp_OrderInfo'] = 'Thanh toan hop dong #' + orderId.slice(0,8);
    vnp_Params['vnp_OrderType'] = 'other';
    vnp_Params['vnp_Amount'] = amount * 100;
    vnp_Params['vnp_ReturnUrl'] = returnUrl;
    vnp_Params['vnp_IpAddr'] = ipAddr;
    vnp_Params['vnp_CreateDate'] = createDate;
    
    if(bankCode !== null && bankCode !== ''){
        vnp_Params['vnp_BankCode'] = bankCode;
    }

    vnp_Params = sortObject(vnp_Params);

    let signData = querystring.stringify(vnp_Params, { encode: false });
    let hmac = crypto.createHmac("sha512", secretKey);
    let signed = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex"); 
    vnp_Params['vnp_SecureHash'] = signed;
    vnpUrl += '?' + querystring.stringify(vnp_Params, { encode: false });

    res.json({ paymentUrl: vnpUrl });
};

const vnpayReturn = async (req, res) => {
    let vnp_Params = req.query;
    let secureHash = vnp_Params['vnp_SecureHash'];

    delete vnp_Params['vnp_SecureHash'];
    delete vnp_Params['vnp_SecureHashType'];

    vnp_Params = sortObject(vnp_Params);

    let secretKey = process.env.VNPAY_SECRET_KEY;
    let signData = querystring.stringify(vnp_Params, { encode: false });
    let hmac = crypto.createHmac("sha512", secretKey);
    let signed = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex");

    if (secureHash === signed) {
        // Kiem tra du lieu co hop le khong, vnp_ResponseCode = 00 la thanh cong
        const orderId = vnp_Params['vnp_TxnRef'];
        const responseCode = vnp_Params['vnp_ResponseCode'];

        if (responseCode === "00") {
            // Update status thanh cong
            res.json({ status: 'success', code: responseCode, orderId });
        } else {
            res.json({ status: 'failed', code: responseCode });
        }
    } else {
        res.status(400).json({ status: 'error', message: 'Invalid signature' });
    }
};

const vnpayIpn = async (req, res) => {
    let vnp_Params = req.query;
    let secureHash = vnp_Params['vnp_SecureHash'];

    delete vnp_Params['vnp_SecureHash'];
    delete vnp_Params['vnp_SecureHashType'];

    vnp_Params = sortObject(vnp_Params);
    let secretKey = process.env.VNPAY_SECRET_KEY;
    let signData = querystring.stringify(vnp_Params, { encode: false });
    let hmac = crypto.createHmac("sha512", secretKey);
    let signed = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex");

    if (secureHash === signed) {
        let orderId = vnp_Params['vnp_TxnRef'];
        let rspCode = vnp_Params['vnp_ResponseCode'];

        // Kiem tra orderId co ton tai trong DB khong
        // Kiem tra amount co khop khong
        // Kiem tra trang thai don hang hien tai (da thanh toan hay chua)
        
        try {
            const contract = await Contract.findByPk(orderId);
            if (!contract) {
                return res.status(200).json({ RspCode: '01', Message: 'Order not found' });
            }

            if (contract.status === 'paid') {
                return res.status(200).json({ RspCode: '02', Message: 'Order already confirmed' });
            }

            if (rspCode === '00') {
                await contract.update({ status: 'paid' });
                
                // --- Notification Trigger ---
                await sendNotification(
                   contract.freelancerId, 
                   'payment', 
                   `💰 Thanh toán thành công! Client đã ký gửi ngân sách cho hợp đồng #${orderId.slice(0,8)}. Tiền đang được giữ an toàn (Escrow)!`,
                   { contractId: orderId }
                );
                // ----------------------------
            } else {
                await contract.update({ status: 'payment_failed' });
            }

            res.status(200).json({ RspCode: '00', Message: 'Success' });
        } catch (error) {
            res.status(200).json({ RspCode: '99', Message: 'Unknown error' });
        }
    } else {
        res.status(200).json({ RspCode: '97', Message: 'Invalid Checksum' });
    }
};

module.exports = { createPaymentUrl, vnpayReturn, vnpayIpn };
