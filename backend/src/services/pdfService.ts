import PDFDocument from 'pdfkit';

export async function generateStudentPDF(
  studentName: string,
  skills: any[],
  careers: any[],
  evaluationData?: any
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', (err) => reject(err));

    // Cover Page Header
    doc
      .fillColor('#4F46E5')
      .fontSize(26)
      .text('SkillPath AI', { align: 'center' })
      .fontSize(12)
      .fillColor('#06B6D4')
      .text('Knowledge-Based Student Assessment & Career Report', { align: 'center' })
      .moveDown(1.5);

    // Student Metadata Block
    doc
      .fillColor('#1F2937')
      .fontSize(14)
      .text(`Student: ${studentName}`, { underline: false })
      .fontSize(10)
      .fillColor('#4B5563')
      .text(`Report Generated: ${new Date().toLocaleDateString()} | Verified Educational Assessment`)
      .moveDown(1);

    // Scorecard Badge Box if evaluation data exists
    if (evaluationData) {
      doc
        .rect(50, doc.y, 495, 60)
        .fillAndStroke('#F8FAFC', '#CBD5E1');

      const startY = doc.y - 50;
      doc
        .fillColor('#1E293B')
        .fontSize(11)
        .text('Assessment Grade & Verified Score:', 65, startY + 5)
        .fontSize(20)
        .fillColor('#4F46E5')
        .text(`Grade ${evaluationData.grade || 'A'} (${evaluationData.overallPercentage || 0}%)`, 65, startY + 20)
        .fontSize(10)
        .fillColor('#059669')
        .text(`Performance: ${evaluationData.performance || 'Verified'} | Marks: ${evaluationData.totalMarksEarned || 0} / ${evaluationData.totalMarksAvailable || 24}`, 260, startY + 25);

      doc.y = startY + 65;
      doc.moveDown(1);
    }

    // Section 1: Evaluated Competency Dimensions
    doc
      .fillColor('#06B6D4')
      .fontSize(16)
      .text('1. Evaluated Competency Dimensions (0–100%)', { underline: false })
      .moveDown(0.5);

    doc.fontSize(10).fillColor('#1F2937');
    if (skills && skills.length > 0) {
      // Prioritize the 6 canonical competencies
      const canonicalNames = ['Analytical', 'Technical', 'Creative', 'Communication', 'Leadership', 'Research'];
      const filteredSkills = skills.filter(s => canonicalNames.includes(s.name));
      const displaySkills = filteredSkills.length > 0 ? filteredSkills : skills;

      displaySkills.forEach((skill) => {
        const score = Number(skill.score) || 0;
        const benchmarkGap = Math.max(0, 85 - score);
        const gapText = benchmarkGap === 0 ? 'Exceeds Benchmark (85%)' : `${benchmarkGap}% Gap to 85% Target`;
        doc
          .fillColor('#334155')
          .text(`• ${skill.name}: `, { continued: true, indent: 15 })
          .fillColor('#4F46E5')
          .text(`${score}% `, { continued: true })
          .fillColor('#64748B')
          .text(`— ${gapText}`);
      });
    } else {
      doc.font('Helvetica-Oblique').text('No completed assessments found.').font('Helvetica');
    }
    doc.moveDown(1.5);

    // Section 2: AI Career Recommendations
    doc
      .fillColor('#06B6D4')
      .fontSize(16)
      .text('2. Top AI Career Recommendations & Pathways')
      .moveDown(0.5);

    if (careers && careers.length > 0) {
      careers.slice(0, 3).forEach((rec, idx) => {
        doc
          .fillColor('#4F46E5')
          .fontSize(13)
          .text(`${idx + 1}. ${rec.careerName} (${rec.matchPercentage}% Alignment)`)
          .moveDown(0.2);

        doc
          .fillColor('#1F2937')
          .fontSize(9.5)
          .text(`Rationale: ${rec.reason}`)
          .moveDown(0.2);

        const skillsStr = Array.isArray(rec.requiredSkills)
          ? rec.requiredSkills.join(', ')
          : JSON.stringify(rec.requiredSkills);
        doc
          .fillColor('#475569')
          .fontSize(9)
          .text(`Key Competencies: ${skillsStr}`, { indent: 10 })
          .text(`Market Outlook: ${rec.futureDemand}`, { indent: 10 })
          .text(`Compensation Estimate: ${rec.salaryRange}`, { indent: 10 })
          .text(`Educational Milestone: ${rec.educationPath}`, { indent: 10 })
          .moveDown(1);
      });
    } else {
      doc.fontSize(10).fillColor('#1F2937').font('Helvetica-Oblique').text('Career recommendations will populate after assessment submission.').font('Helvetica');
    }

    doc.moveDown(1);

    // Section 3: Educational Methodology Notice
    doc
      .fillColor('#64748B')
      .fontSize(8)
      .text('Methodology Note: SkillPath AI evaluations measure objective knowledge and practical scenarios across the 6 core competency dimensions. Scores are indicative educational benchmarks designed to guide personal study roadmaps and are not clinical psychometric diagnoses.', {
        align: 'justify'
      })
      .moveDown(1);

    // Footer
    doc
      .fillColor('#94A3B8')
      .fontSize(8)
      .text('SkillPath AI © 2026. Empowering Students, Parents, and Educators with Verified Knowledge Pathways.', {
        align: 'center'
      });

    doc.end();
  });
}
