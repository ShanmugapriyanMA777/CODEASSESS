import fs from 'fs';
import path from 'path';
import { QUANTITATIVE_CHAPTERS } from '../../../frontend/src/data/aptitude/chapters/quantitative.js';
import { LOGICAL_CHAPTERS } from '../../../frontend/src/data/aptitude/chapters/logical.js';
import { VERBAL_CHAPTERS } from '../../../frontend/src/data/aptitude/chapters/verbal.js';
import { DATA_INTERPRETATION_CHAPTERS } from '../../../frontend/src/data/aptitude/chapters/dataInterpretation.js';
import { PUZZLES_CHAPTERS } from '../../../frontend/src/data/aptitude/chapters/puzzles.js';
import { ALL_MASTERY_TOPICS, ALL_QUICK_REVISION_ROWS, GOLDEN_RULES } from '../../../frontend/src/data/aptitude/masteryGuideAll.js';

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

  for (const t of ALL_MASTERY_TOPICS) {
    const category =
      t.unitId === 'unit-1'
        ? 'Logical Reasoning'
        : 'Quantitative Aptitude';
    const visualSummary = t.visual
      ? `\n\n### Visual Mind Map & Solving Flow\n- **Core Concept:** ${t.visual.mindMap.centerTitle} — ${t.visual.mindMap.centerSubtitle}\n` +
        t.visual.mindMap.branches.map((b) => `- **${b.title}:** ${b.items.join('; ')}`).join('\n') +
        `\n- **Decision Steps:** ` +
        t.visual.flowchart.steps.map((s, i) => `${i + 1}. ${s.title} (${s.detail})`).join(' -> ')
      : '';
    docs.push({
      title: `24SD311 Mastery Topic ${t.number}: ${t.title}`,
      category,
      subCategory: t.shortTitle,
      difficulty: t.difficulty || 'Foundational',
      sourceType: 'LESSON',
      markdown: `${t.markdown}${visualSummary}`,
    });
  }

  // Also include consolidated 24SD311 Revision & Golden Rules Sheet
  docs.push({
    title: '24SD311 Quick Revision & Golden Rules Cheat Sheet',
    category: 'Logical Reasoning',
    subCategory: 'Revision & Shortcuts',
    difficulty: 'Foundational',
    sourceType: 'TUTORIAL',
    markdown: [
      '# 24SD311 Quick Formula & Shortcut Revision Sheet',
      '## Golden Exam Rules',
      ...GOLDEN_RULES.map((r) => `- ${r}`),
      '## Master Topic Cheat Table',
      ...ALL_QUICK_REVISION_ROWS.map((r) => `- **${r.topic}** (*${r.mainSkill}*): ${r.trick}`),
    ].join('\n\n'),
  });

  const outDir = path.resolve(process.cwd(), 'assets/knowledge');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'codeassess_curriculum.json');
  fs.writeFileSync(outPath, JSON.stringify(docs, null, 2), 'utf-8');
  console.log(`Exported ${docs.length} CodeAssess curriculum documents to ${outPath}`);
}

run();
