const express = require('express');
const multer = require('multer');
const pdfExtraction = require('pdf-extraction');
const { PDFParse: pdfParseFallback } = require('pdf-parse');
const { GoogleGenAI } = require('@google/genai');
const Exam = require('../models/Exam');

const router = express.Router();

if (process.env.DISABLE_TLS_CERT_VERIFICATION === 'true') {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    console.warn('⚠️ TLS certificate verification is disabled. Use only in development.');
}

// Initialize the AI client using your .env key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const storage = multer.memoryStorage();
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } 
});

const validatePdfBuffer = async (buffer) => {
    let pdfData;
    try {
        pdfData = await pdfExtraction(buffer);
    } catch (pdfError) {
        console.warn('pdf-extraction failed during validation, falling back to pdf-parse:', pdfError.message);
        pdfData = await pdfParseFallback(buffer);
    }

    if (!pdfData || !pdfData.text || !pdfData.text.trim()) {
        throw new Error('Could not extract readable text from PDF. Please upload a different PDF.');
    }

    const text = pdfData.text.replace(/\n\s*\n/g, '\n').trim();
    if (text.length < 100) {
        throw new Error('PDF contains too little readable text. Please upload a more complete syllabus.');
    }

    const pages = pdfData.numpages ?? pdfData.info?.NPages ?? null;
    if (pages !== null && pages < 1) {
        throw new Error('PDF contains no readable pages.');
    }

    return { text, pages };
};

const aiGenerateWithRetry = async (prompt, attempt = 0) => {
    try {
        const aiResponse = await ai.models.generateContent({
            model: 'gemini-3.6-flash',
            contents: prompt,
        });
        return aiResponse.text;
    } catch (error) {
        if (attempt < 2) {
            console.warn(`Retrying AI generation, attempt ${attempt + 2}...`, error.message);
            return aiGenerateWithRetry(prompt, attempt + 1);
        }
        throw error;
    }
};

// ==========================================
// 1. POST ROUTE: UPLOAD SYLLABUS & GENERATE EXAM
// ==========================================
router.post('/syllabus', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded.' });
        }
        if (req.file.mimetype !== 'application/pdf') {
            return res.status(400).json({ error: 'Invalid file format. Please upload a PDF.' });
        }

        // 1. Extract and clean the text using validation logic
        const { text: extractedText } = await validatePdfBuffer(req.file.buffer);

        // 👇 THIS IS THE NEW OPTIMIZED PROMPT 👇
        // 2. Craft the Prompt for the AI 
        const subject = req.body.subject || 'General';
        const teacherName = req.body.teacherName || 'Course Instructor';
        const template = req.body.template || 'Standard';
        const format = req.body.format || 'Standard Exam';
        const tags = typeof req.body.tags === 'string'
            ? req.body.tags.split(',').map((tag) => tag.trim()).filter(Boolean)
            : Array.isArray(req.body.tags)
                ? req.body.tags.map((tag) => tag.trim()).filter(Boolean)
                : [];

        const prompt = `
You are a distinguished Senior Professor and Chief Examiner in the Department of Computer Science and Engineering. Your objective is to synthesize the provided academic material into a rigorous, university-level examination paper that evaluates deep theoretical understanding and advanced applied system design.

EXAM CONTEXT:
- Subject: ${subject}
- Instructor: ${teacherName}
- Template: ${template}
- Tags: ${tags.length ? tags.join(', ') : 'None'}
- Output format: ${format}

CRITICAL CONSTRAINTS & GENERATION RULES:

1. INTERROGATIVE PHRASING STRICTLY REQUIRED: Every single question MUST be phrased as a direct question ending in a question mark (?). You are strictly forbidden from using imperative commands such as "Explain," "Describe," "Define," "Design," "Trace," or "Discuss."
   * WRONG (Command): "Explain the architecture of MapReduce."
   * CORRECT (Interrogative): "What are the core architectural components of a MapReduce framework, and how do they interact during distributed execution?"

2. ZERO SOURCE REFERENCING: Treat this as a finalized, physical exam paper. Never use meta-language referring to the provided text. Banned phrases include: "Based on the text," "Mentioned in the syllabus," "According to the course," or "As defined above."

3. BLOOM'S TAXONOMY ALIGNMENT: Ensure academic rigor scales with the point value.
   * Part A must target Recall and Comprehension.
   * Part B must target Application and Analysis.
   * Part C must target Synthesis, Evaluation, and Complex System Architecture.

4. STRICT FORMATTING: Do not include any conversational filler, introductory, or concluding remarks (e.g., "Here is the exam"). Output ONLY the requested headers and questions. Use exactly ### for section headers and ** for emphasizing key technical terms.

EXAMINATION STRUCTURE:

### Part A: 2-Mark Questions (Definitions & Core Concepts)
Generate 10 direct, concise questions testing foundational terminology, definitions, and basic principles. (Every item must be a direct question ending in '?')

### Part B: 5-Mark Questions (Mechanisms & Explanations)
Generate 8 interrogative questions requiring students to analyze processes, architectural components, or execution frameworks. (Every item must be a direct question ending in '?')

### Part C: 10-Mark Questions (System Design & Detailed Analysis)
Generate 4 complex, multi-part interrogative questions requiring comprehensive system design, lifecycle analysis, integration strategies, or in-depth technical problem-solving. You may use sub-questions (e.g., a, b, c). (Every item must be a direct question ending in '?')

Material to Evaluate:
${extractedText}
`;
        // 👆 END OF NEW PROMPT 👆

        // 3. Call the Gemini API
        const examText = await aiGenerateWithRetry(prompt);

        // 4. Save the document to MongoDB
        const newExam = new Exam({
            filename: req.file.originalname,
            subject,
            teacherName,
            template,
            format,
            tags,
            rawSyllabusText: extractedText,
            generatedExam: examText,
            finalExam: examText,
            ownerId: req.body.userId || 'anonymous',
            ownerEmail: req.body.userEmail || '',
        });
        
        await newExam.save(); 
        console.log("💾 Exam successfully saved to MongoDB!");

        // 5. Send the response back to the frontend
        res.status(200).json({
            message: "✅ Syllabus parsed, exam generated, and saved to database successfully",
            examPaper: examText,
            examId: newExam._id,
            subject,
            teacherName,
            template,
            format,
            tags,
        });

    } catch (error) {
        console.error('❌ Server Error:', error);
        res.status(500).json({ error: 'Failed to process the request.' });
    }
});

// ==========================================
// 2. POST ROUTE: VALIDATE PDF UPLOAD
// ==========================================
router.post('/validate', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded.' });
        }
        if (req.file.mimetype !== 'application/pdf') {
            return res.status(400).json({ error: 'Invalid file format. Please upload a PDF.' });
        }

        const validated = await validatePdfBuffer(req.file.buffer);
        res.status(200).json({ message: 'PDF is readable.', pages: validated.pages });
    } catch (error) {
        console.error('❌ PDF validation failed:', error.message);
        res.status(400).json({ error: error.message });
    }
});

// ==========================================
// 3. GET ROUTE: FETCH EXAM HISTORY
// ==========================================
router.get('/history', async (req, res) => {
    try {
        console.log("📂 Fetching exam history from database...");
        const ownerId = req.query.userId;
        if (!ownerId) {
            return res.status(400).json({ error: 'Missing user ID for history request.' });
        }
        
        const exams = await Exam.find({ ownerId }).sort({ createdAt: -1 });
        
        res.status(200).json(exams);
        
    } catch (error) {
        console.error("❌ Error fetching history:", error);
        res.status(500).json({ error: 'Failed to fetch exam history' });
    }
});

// ==========================================
// 3. GET ROUTE: FETCH ANALYTICS
// ==========================================
router.get('/analytics', async (req, res) => {
    try {
        const ownerId = req.query.userId;
        if (!ownerId) {
            return res.status(400).json({ error: 'Missing user ID for analytics request.' });
        }
        const totalExams = await Exam.countDocuments({ ownerId });
        const templateStats = await Exam.aggregate([
            { $match: { ownerId } },
            { $group: { _id: '$template', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 1 }
        ]);
        const tagStats = await Exam.aggregate([
            { $match: { ownerId } },
            { $unwind: '$tags' },
            { $group: { _id: '$tags', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 1 }
        ]);

        res.status(200).json({
            totalExams,
            topTemplate: templateStats[0]?._id || 'Standard',
            topTag: tagStats[0]?._id || 'None'
        });
    } catch (error) {
        console.error('❌ Error fetching analytics:', error);
        res.status(500).json({ error: 'Failed to fetch analytics' });
    }
});

// ==========================================
// 4. PUT ROUTE: UPDATE A SAVED EXAM
// ==========================================
router.put('/exam/:id', async (req, res) => {
    try {
        const { examText, subject, teacherName, template, tags, format, userId } = req.body;
        const exam = await Exam.findById(req.params.id);

        if (!exam) {
            return res.status(404).json({ error: 'Exam not found' });
        }

        if (userId && exam.ownerId !== userId) {
            return res.status(403).json({ error: 'You are not allowed to update this exam.' });
        }

        if (examText) {
            exam.generatedExam = examText;
            exam.finalExam = examText;
        }
        if (subject) exam.subject = subject;
        if (teacherName) exam.teacherName = teacherName;
        if (template) exam.template = template;
        if (format) exam.format = format;
        if (typeof tags !== 'undefined') {
            exam.tags = Array.isArray(tags)
                ? tags.map((tag) => tag.trim()).filter(Boolean)
                : typeof tags === 'string'
                    ? tags.split(',').map((tag) => tag.trim()).filter(Boolean)
                    : exam.tags;
        }

        exam.updatedAt = Date.now();
        await exam.save();

        res.status(200).json({ message: 'Exam updated successfully', exam });
    } catch (error) {
        console.error('❌ Error updating exam:', error);
        res.status(500).json({ error: 'Failed to update exam' });
    }
});

module.exports = router;