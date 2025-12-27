const mongoose = require('mongoose');

const starline_game_rates_schema = new mongoose.Schema({
    single_digit_val_1: {
        type: String,
    },
    single_digit_val_2: {
        type: String,
    },
    single_pana_val_1: {
        type: String,
    },
    single_pana_val_2: {
        type: String,
    },
    double_pana_val_1: {
        type: String,
    },
    double_pana_val_2: {
        type: String,
    },
    tripple_pana_val_1: {
        type: String,
    },
    tripple_pana_val_2: {
        type: String,
    },


    insert_date: {
        type: Date,
        default: Date.now,
    },
});

const starline_game_rates_module = mongoose.model('starline_game_rates', starline_game_rates_schema);

module.exports = starline_game_rates_module;