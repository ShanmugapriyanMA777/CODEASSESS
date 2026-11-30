import fs from 'fs';
import path from 'path';
import { QUANTITATIVE_CHAPTERS } from '../../../frontend/src/data/aptitude/chapters/quantitative.js';
import { LOGICAL_CHAPTERS } from '../../../frontend/src/data/aptitude/chapters/logical.js';
import { VERBAL_CHAPTERS } from '../../../frontend/src/data/aptitude/chapters/verbal.js';
import { DATA_INTERPRETATION_CHAPTERS } from '../../../frontend/src/data/aptitude/chapters/dataInterpretation.js';
import { PUZZLES_CHAPTERS } from '../../../frontend/src/data/aptitude/chapters/puzzles.js';
import { LOGICAL_REASONING_TOPICS } from '../../../frontend/src/data/aptitude/logicalReasoningData.js';

function chapterToMarkdown(categoryLabel: string, ch: any): string {
  const parts: string[] = [`# ${categoryLabel}: ${ch.title}\n\n${ch.description || ''}`];
  for (const lesson of ch.lessons || []) {
    parts.push(`## ${lesson.title} (${lesson.difficulty})\n\n${lesson.introduction || ''}`);
    if (Array.isArray(lesson.conceptualExplanation)) {
      parts.push('### Concepts\n' + lesson.conceptualExplanation.map((p: string) => `- ${p}`).join('\n'));
    }
    if (Array.isArray(lesson.importantFormulas)) {
      parts.push(
        '### Important Formulas\n' +
          lesson.importantFormulas
            .map((f: any) => `- **${f.name}:** \`${f.formula}\` — ${f.explanation} (Used in: ${f.whereUsed})`)
            .join('\n')
      );
    }
    if (Array.isArray(lesson.solvedExamples)) {
      parts.push(
        '### Solved Examples\n' +
          lesson.solvedExamples
            .map(
              (ex: any, i: number) =>
                `#### Example ${i + 1}: ${ex.problemStatement}\n` +
                (ex.stepByStepSolution || []).map((s: string, si: number) => `${si + 1}. ${s}`).join('\n') +
                `\n**Answer:** ${ex.finalAnswer}\n**Shortcut:** ${ex.shortcutMethod}`
            )
            .join('\n\n')
      );
    }
    if (Array.isArray(lesson.shortcutTechniques)) {
      parts.push(
        '### Shortcuts & Mental Tricks\n' +
          lesson.shortcutTechniques
            .map((t: any) => `- **${t.title}** (${t.timeSaved}): \`${t.formulaOrRule}\` — ${t.howToApply} Example: ${t.mentalMathExample}`)
            .join('\n')
      );
    }
    if (Array.isArray(lesson.commonMistakes)) {
      parts.push(
        '### Common Mistakes\n' +
          lesson.commonMistakes
            .map((m: any) => `- **Mistake:** ${m.mistake} | **Correction:** ${m.correction} | **Tip:** ${m.tip}`)
            .join('\n')
      );
    }
  }
  return parts.join('\n\n');
}

function run() {
  const docs: any[] = [];

  const categorySets = [
    { category: 'Quantitative Aptitude', chapters: QUANTITATIVE_CHAPTERS },
    { category: 'Logical Reasoning', chapters: LOGICAL_CHAPTERS },
    { category: 'Verbal Ability & Grammar', chapters: VERBAL_CHAPTERS },
    { category: 'Data Interpretation', chapters: DATA_INTERPRETATION_CHAPTERS },
    { category: 'Logical Reasoning', chapters: PUZZLES_CHAPTERS },
  ];

  for (const set of categorySets) {
    for (const ch of set.chapters) {
      docs.push({
        title: `${set.category} — ${ch.title}`,
        category: set.category,
        subCategory: ch.title,
        difficulty: ch.lessons?.[0]?.difficulty || 'Beginner',
        sourceType: 'LESSON',
        markdown: chapterToMarkdown(set.category, ch),
      });
    }
  }

  for (const t of LOGICAL_REASONING_TOPICS) {
    docs.push({
      title: `Logical Reasoning Guide: ${t.title}`,
      category: 'Logical Reasoning',
      subCategory: t.shortTitle,
      difficulty: 'Beginner',
      sourceType: 'LESSON',
      markdown: t.markdown,
    });
  }

  const outDir = path.resolve(process.cwd(), 'assets/knowledge');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'codeassess_curriculum.json');
  fs.writeFileSync(outPath, JSON.stringify(docs, null, 2), 'utf-8');
  console.log(`Exported ${docs.length} CodeAssess curriculum documents to ${outPath}`);
}

run();
