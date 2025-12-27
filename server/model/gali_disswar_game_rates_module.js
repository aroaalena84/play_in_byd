const mongoose = require('mongoose');

const gali_disswar_game_rates_schema = new mongoose.Schema({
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
    jodi_digit_val_1: {
        type: String,
    },
    jodi_digit_val_2: {
        type: String,
    },


    insert_date: {
        type: Date,
        default: Date.now,
    },
});

const gali_disswar_game_rates_module = mongoose.model('gali_disswar_game_rates', gali_disswar_game_rates_schema);

module.exports = gali_disswar_game_rates_module;