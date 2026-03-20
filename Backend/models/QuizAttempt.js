const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  questions: [{
    question: String,
    submitted_answer: String,
    correct_answer: String,
    category: String,
    difficulty: String,
    is_correct: Boolean,
    error_type: String
  }],
  score: {
    type: Number,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);
