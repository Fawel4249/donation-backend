const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const ApiContracts = require("authorizenet").APIContracts;
const ApiControllers = require("authorizenet").APIControllers;

// 🔐 ENV KEYS (we add later)
const API_LOGIN_ID = process.env.API_LOGIN_ID;
const TRANSACTION_KEY = process.env.TRANSACTION_KEY;

// CREATE PAYMENT SESSION
app.post("/create-payment", async (req, res) => {
    const amount = req.body.amount;

    const merchantAuthentication = new ApiContracts.MerchantAuthenticationType();
    merchantAuthentication.setName(API_LOGIN_ID);
    merchantAuthentication.setTransactionKey(TRANSACTION_KEY);

    const transactionRequest = new ApiContracts.TransactionRequestType();
    transactionRequest.setTransactionType("authCaptureTransaction");
    transactionRequest.setAmount(amount);

    const request = new ApiContracts.GetHostedPaymentPageRequest();
    request.setMerchantAuthentication(merchantAuthentication);
    request.setTransactionRequest(transactionRequest);

    const ctrl = new ApiControllers.GetHostedPaymentPageController(request);

    ctrl.execute(function () {
        const apiResponse = ctrl.getResponse();

        if (apiResponse && apiResponse.getMessages().getResultCode() === "Ok") {
            const token = apiResponse.getToken();
            res.json({ token });
        } else {
            res.status(500).json({ error: "Payment init failed" });
        }
    });
});

// START SERVER
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running on port " + PORT));