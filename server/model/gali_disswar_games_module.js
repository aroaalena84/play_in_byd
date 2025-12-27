const mongoose = require('mongoose');

const gali_disswar_games_schema = new mongoose.Schema({
    game_name: {
        type: String,
        required: true,
    },
    status: {
        type: Number,
        required: true,
    },

    open_time_sort: {
        type: Date,
    },
});

const gali_disswar_games_module = mongoose.model('gali_disswar_games', gali_disswar_games_schema);

module.exports = gali_disswar_games_module;