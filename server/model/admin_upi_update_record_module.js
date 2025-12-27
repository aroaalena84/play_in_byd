const mongoose = require('mongoose');

const admin_upi_update_record_schema = new mongoose.Schema({
    upi_id: {
        type: String,
        required: true,
    },


    update_date: {
        type: Date,
        default: Date.now,
    },
});

const admin_upi_update_record_module = mongoose.model('admin_upi_update_record', admin_upi_update_record_schema);

module.exports = admin_upi_update_record_module;