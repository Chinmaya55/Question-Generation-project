const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
    filename: {
        type: String,
        required: true
    },
    rawSyllabusText: {
        type: String,
        required: true
    },
    generatedExam: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Exam', examSchema);