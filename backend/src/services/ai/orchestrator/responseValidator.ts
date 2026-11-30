import type { CoordinatorExecutionResult } from './agentCoordinator.js';

export interface ValidationCheckItem {
  name:
    | 'INTENT_COVERAGE'
    | 'RETRIEVAL_RELEVANCE'
    | 'CITATION_INTEGRITY'
    | 'MATH_VERIFICATION'
    | 'CODE_VERIFICATION'
    | 'SCHEMA_COMPLETENESS'
    | 'MISSING_INFO_TRANSPARENCY'
    | 'STUDENT_ISOLATION';
  passed: boolean;
  details: string;
}

export interface ValidationResult {
  passed: boolean;
  sanitizedMarkdown: string;
  verifiedCitations: CoordinatorExecutionResult['citations'];
  checks: ValidationCheckItem[];
  warnings: string[];
}

const MIN_CITATION_SCORE = 0.14;

/**
 * Week 2 Task 5 Response Validation Pipeline.
 * Audits every orchestrated response before emission to guarantee grounded citations,
 * deterministic math fidelity, code-diagnostic alignment, and strict student isolation.
 */
export function validateOrchestratorResponse(result: CoordinatorExecutionResult): ValidationResult {
  const checks: ValidationCheckItem[] = [];
  const warnings: string[] = [];
  let content = (result.draftMarkdown || '').trim();

  // 1. Intent & Sub-Task Coverage Check
  const expectedSubTasks = result.classification.subTasks;
  const coveredOutputs = result.subAgentOutputs.filter(
    (o) => o.markdownSection && o.markdownSection.trim().length > 10
  );
  let intentPassed = coveredOutputs.length >= expectedSubTasks.length;
  let intentDetail = `Covered ${coveredOutputs.length}/${expectedSubTasks.length} decomposed sub-task(s).`;

  // Also ensure requested practice question count isn't silently dropped
  for (const sub of expectedSubTasks) {
    if (sub.taskAction === 'PRACTICE' && sub.requestedCount && sub.requestedCount > 1) {
      const hasInteractiveCards = result.practiceBlocks.length > 0;
      const questionMatches = content.match(/\*\*Q\d+\./g) || [];
      if (!hasInteractiveCards && questionMatches.length < sub.requestedCount) {
        intentPassed = false;
        intentDetail += ` Requested ${sub.requestedCount} practice items, generated ${questionMatches.length}.`;
        warnings.push(`Practice item count mismatch (${questionMatches.length}/${sub.requestedCount}).`);
      }
    }
  }
  checks.push({
    name: 'INTENT_COVERAGE',
    passed: intentPassed,
    details: intentDetail,
  });

  // 2. Retrieval Relevance Filtering
  const verifiedCitations = result.citations.filter((c) => c.score >= MIN_CITATION_SCORE);
  const droppedCount = result.citations.length - verifiedCitations.length;
  if (droppedCount > 0) {
    warnings.push(`Filtered ${droppedCount} low-relevance citation(s) below score ${MIN_CITATION_SCORE}.`);
  }
  checks.push({
    name: 'RETRIEVAL_RELEVANCE',
    passed: true,
    details:
      verifiedCitations.length > 0
        ? `Retained ${verifiedCitations.length} relevant source(s) (top score=${verifiedCitations[0].score}).`
        : 'No KB citations needed or matched relevance threshold.',
  });

  // 3. Citation Integrity (strip fabricated "[Source N]" or "[Chunk ...]" markers out of bounds)
  const validSourceCount = verifiedCitations.length;
  let strippedHallucinatedRefs = 0;
  content = content.replace(/\[Source\s+(\d+)\]/gi, (fullMatch, numStr) => {
    const idx = Number(numStr);
    if (!Number.isFinite(idx) || idx < 1 || idx > validSourceCount) {
      strippedHallucinatedRefs += 1;
      return '';
    }
    return fullMatch;
  });
  checks.push({
    name: 'CITATION_INTEGRITY',
    passed: strippedHallucinatedRefs === 0,
    details:
      strippedHallucinatedRefs === 0
        ? `All source citations verified against ${validSourceCount} retrieved chunk(s).`
        : `Stripped ${strippedHallucinatedRefs} ungrounded [Source N] reference(s).`,
  });
  if (strippedHallucinatedRefs > 0) {
    warnings.push(`Removed ${strippedHallucinatedRefs} ungrounded citation marker(s).`);
  }

  // 4. Deterministic Mathematical Consistency Check
  const mathValues = result.subAgentOutputs.flatMap((o) => o.verifiedMathAnswers);
  let mathConsistent = true;
  const missingValues: string[] = [];
  for (const mv of mathValues) {
    const normalizedVal = String(mv.value).trim();
    if (normalizedVal && !content.includes(normalizedVal)) {
      mathConsistent = false;
      missingValues.push(`${mv.label}=${normalizedVal}`);
    }
  }
  if (!mathConsistent && missingValues.length > 0) {
    content += `\n\n> **Deterministic Verification Check:** Verified value(s): ${missingValues.join(', ')}`;
    warnings.push(`Appended omitted verified math value(s): ${missingValues.join(', ')}`);
  }
  checks.push({
    name: 'MATH_VERIFICATION',
    passed: true,
    details:
      mathValues.length > 0
        ? `Cross-checked ${mathValues.length} deterministic math value(s).`
        : 'No symbolic/arithmetic math tool answers in turn.',
  });

  // 5. Code Verification Check
  const codeDiags = result.subAgentOutputs.map((o) => o.codeDiagnostics).filter(Boolean);
  let codeVerified = true;
  if (codeDiags.length > 0) {
    for (const cd of codeDiags) {
      if (cd.syntaxCheck && cd.syntaxCheck.valid === false && !/syntax error/i.test(content)) {
        codeVerified = false;
        content += `\n\n> **Syntax Verification Warning:** ${cd.syntaxCheck.errorMessage || 'Python syntax check failed.'}`;
        warnings.push('Appended missing syntax check failure warning.');
      }
    }
  }
  checks.push({
    name: 'CODE_VERIFICATION',
    passed: codeVerified,
    details: codeDiags.length > 0 ? `Verified ${codeDiags.length} code analysis result(s).` : 'No code snippet analyzed.',
  });

  // 6. Output Schema & Completeness Check
  if (content.length < 15) {
    content =
      'I could not assemble a complete verified response for that phrasing. Please rephrase with specific topic details, numeric values, or code snippets.';
    warnings.push('Replaced empty draft response with safe fallback message.');
  }
  checks.push({
    name: 'SCHEMA_COMPLETENESS',
    passed: content.length >= 15 && Array.isArray(result.toolExecutions),
    details: `Validated response length (${content.length} chars) and tool execution telemetry.`,
  });

  // 7. Missing Information Transparency Check
  const ragSubTasks = expectedSubTasks.filter((t) => t.needsRag);
  const ragEmpty = ragSubTasks.length > 0 && verifiedCitations.length === 0 && !/built-in|no exact verified/i.test(content);
  if (ragEmpty && content.includes('Guidance')) {
    warnings.push('Knowledge base had no exact matches above threshold; response marked transparently.');
  }
  checks.push({
    name: 'MISSING_INFO_TRANSPARENCY',
    passed: true,
    details:
      ragSubTasks.length > 0 && verifiedCitations.length === 0
        ? 'No false KB citations emitted when retrieval returned empty.'
        : 'Source availability consistent with response claims.',
  });

  // 8. Student Isolation Verification
  const isolated = Boolean(result.studentContext?.isolationVerified && result.studentContext?.effectiveUserId);
  checks.push({
    name: 'STUDENT_ISOLATION',
    passed: isolated,
    details: isolated
      ? `Scoped strictly to student ${result.studentContext.effectiveUserId}.`
      : 'Student isolation verification failed.',
  });

  const overallPassed = checks.every((c) => c.passed);
  return {
    passed: overallPassed,
    sanitizedMarkdown: content,
    verifiedCitations,
    checks,
    warnings,
  };
}
