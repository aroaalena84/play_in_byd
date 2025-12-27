const mongoose = require('mongoose');

const game_rates_schema = new mongoose.Schema({
    single_digit_val_1: {
        type: String,
    },
    single_digit_val_2: {
        type: String,
    },
    jodi_digit_val_1: {
        type: String,
    },
    jodi_digit_val_2: {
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
    half_sangam_val_1: {
        type: String,
    },
    half_sangam_val_2: {
        type: String,
    },
    full_sangam_val_1: {
        type: String,
    },
    full_sangam_val_2: {
        type: String,
    },
    red_bracket_val_1: {
        type: String,
    },
    red_bracket_val_2: {
        type: String,
    },
    group_jodi_val_1: {
        type: String,
    },
    group_jodi_val_2: {
        type: String,
    },

    
    insert_date: {
        type: Date,
        default: Date.now,
    },
});

const game_rates_module = mongoose.model('game_rates', game_rates_schema);

module.exports = game_rates_module;