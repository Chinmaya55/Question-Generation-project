const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-extraction');
const { GoogleGenAI } = require('@google/genai'); 
const Exam = require('../models/Exam');

const router = express.Router();

// Initialize the AI client using your .env key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const storage = multer.memoryStorage();
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } 
});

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

        // 1. Extract and clean the text
        const pdfData = await pdfParse(req.file.buffer);
        let extractedText = pdfData.text.replace(/\n\s*\n/g, '\n').trim();

        if (!extractedText) {
            return res.status(400).json({ error: 'Could not extract text.' });
        }

        // 👇 THIS IS THE NEW OPTIMIZED PROMPT 👇
        // 2. Craft the Prompt for the AI 
        const prompt = `
You are a distinguished Senior Professor and Chief Examiner in the Department of Computer Science and Engineering. Your objective is to synthesize the provided academic material into a rigorous, university-level examination paper that evaluates deep theoretical understanding and advanced applied system design.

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
        const aiResponse = await ai.models.generateContent({
            model: 'gemini-3.6-flash',
            contents: prompt
        });

        const examText = aiResponse.text;

        // 4. Save the document to MongoDB
        const newExam = new Exam({
            filename: req.file.originalname,
            rawSyllabusText: extractedText,
            generatedExam: examText
        });
        
        await newExam.save(); 
        console.log("💾 Exam successfully saved to MongoDB!");

        // 5. Send the response back to the frontend
        res.status(200).json({
            message: "✅ Syllabus parsed, exam generated, and saved to database successfully",
            examPaper: examText
        });

    } catch (error) {
        console.error('❌ Server Error:', error);
        res.status(500).json({ error: 'Failed to process the request.' });
    }
});

// ==========================================
// 2. GET ROUTE: FETCH EXAM HISTORY
// ==========================================
router.get('/history', async (req, res) => {
    try {
        console.log("📂 Fetching exam history from database...");
        
        // Find all exams and sort them by the newest date first (-1)
        const exams = await Exam.find().sort({ createdAt: -1 });
        
        // Send the array of saved exams back to the frontend
        res.status(200).json(exams);
        
    } catch (error) {
        console.error("❌ Error fetching history:", error);
        res.status(500).json({ error: 'Failed to fetch exam history' });
    }
});

module.exports = router;