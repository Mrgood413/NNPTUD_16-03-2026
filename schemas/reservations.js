let mongoose = require('mongoose');

let reservationItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Types.ObjectId,
        ref: 'product',
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    }
}, { _id: false });

let reservationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Types.ObjectId,
        ref: 'user',
        required: true
    },
    items: {
        type: [reservationItemSchema],
        required: true,
        validate: v => Array.isArray(v) && v.length > 0
    },
    status: {
        type: String,
        enum: ['PENDING', 'CANCELLED', 'COMPLETED'],
        default: 'PENDING'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('reservation', reservationSchema);

