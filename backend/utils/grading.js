function calculateGrade(total) {
    if (total >= 85) return 'A';
    if (total >= 80) return 'A-';
    if (total >= 75) return 'B+';
    if (total >= 70) return 'B';
    if (total >= 65) return 'B-';
    if (total >= 60) return 'C+';
    if (total >= 55) return 'C';
    if (total >= 50) return 'D';
    return 'F';
}

function validateAndComputeMarks(quiz, midterm, finalExam) {
    const q = Number(quiz);
    const m = Number(midterm);
    const f = Number(finalExam);

    if (Number.isNaN(q) || q < 0 || q > 15) {
        return { error: 'Quiz marks must be between 0 and 15.' };
    }
    if (Number.isNaN(m) || m < 0 || m > 35) {
        return { error: 'Midterm marks must be between 0 and 35.' };
    }
    if (Number.isNaN(f) || f < 0 || f > 50) {
        return { error: 'Final marks must be between 0 and 50.' };
    }

    const total = Number((q + m + f).toFixed(2));
    const grade = calculateGrade(total);

    return { quiz: q, midterm: m, final: f, total, grade };
}

module.exports = {
    calculateGrade,
    validateAndComputeMarks,
};
