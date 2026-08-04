const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
    filename: {
        type: String,
        required: true
    },
    subject: {
        type: String,
        default: 'General'
    },
    teacherName: {
        type: String,
        default: 'Instructor'
    },
    template: {
        type: String,
        default: 'Standard'
    },
    tags: {
        type: [String],
        default: []
    },
    format: {
        type: String,
        default: 'Standard Exam'
    },
    rawSyllabusText: {
        type: String,
        required: true
    },
    generatedExam: {
        type: String,
        required: true
    },
    finalExam: {
        type: String,
        required: true
    },
    ownerId: {
        type: String,
        required: true,
    },
    ownerEmail: {
        type: String,
        default: ''
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Exam', examSchema);