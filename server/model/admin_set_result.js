const mongoose = require('mongoose');

const admin_set_result_schema = new mongoose.Schema({
    wingo: {
        wingo30: { type: String, default: -1 },
        wingo1: { type: String, default: -1 },
        wingo3: { type: String, default: -1 },
        wingo5: { type: String, default: -1 },
        wingo10: { type: String, default: -1 },
    },
    no_0:{
        type: String,
    },
    no_1:{
        type: String,
    },
    no_2:{
        type: String,
    },
    no_3:{
        type: String,
    },
    no_4:{
        type: String,
    },
    no_5:{
        type: String,
    },
    no_6:{
        type: String,
    },
    no_7:{
        type: String,
    },
    no_8:{
        type: String,
    },
    no_9:{
        type: String,
    },
    size_big:{
        type: String,
    },
    size_small:{
        type: String,
    },
    color_red:{
        type: String,
    },
    color_green:{
        type: String,
    },
    color_violet:{
        type: String,
    },
    
})

module.exports = mongoose.model('admin_set_result', admin_set_result_schema);