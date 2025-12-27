const mongoose = require('mongoose');

const winGoBets_schema = new mongoose.Schema({
    id_product: {
        type: Number,
        required: true,
    },
    phone: {
        type: Number,
        required: true,
    },
    result: {
        type: String,
        required: true,
    },
    level: {
        type: String,
        required: true,
    },
    money: {
        type: String,
        required: true, 
    },
    amount: {
        type: Number,
        required: true,
    },
    fee: {
        type: Number,
        required: true,
    },
         
    },
    {
        timestamps: true,
    }
); 