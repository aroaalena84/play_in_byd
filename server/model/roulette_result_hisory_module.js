const mongoose = require('mongoose');

const roulette_result_hisory_schema = new mongoose.Schema({
    gameDB_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'game',
        required: true,
    },
    number: {
        type: String,
        required: true,
    },
    result_token: {
        type: String,
        required: true,
    },
    
    
    result_date: {
        type: Date,
        required: true,
    },
    declare_date: {
        type: Date,
        required: true,
    },
});

const roulette_result_hisory_module = mongoose.model('roulette_result_hisory', roulette_result_hisory_schema);

module.exports = roulette_result_hisory_module;