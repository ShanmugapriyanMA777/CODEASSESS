import { AptitudeChapter } from '../types';

export const VERBAL_CHAPTERS: AptitudeChapter[] = [
  {
    id: 'spotting-errors',
    categoryId: 'verbal',
    title: 'Spotting Errors & Subject-Verb Agreement',
    description: 'Master rule of proximity, intervening phrases, collective nouns, correlative conjunctions, parallel structures, and tense consistency.',
    iconName: 'FileCheck',
    order: 1,
    totalQuestions: 25,
    estimatedHours: 2.5,
    lessons: [
      {
        id: 'sva-core',
        chapterId: 'spotting-errors',
        categoryId: 'verbal',
        title: 'Subject-Verb Agreement, Proximity Rules, Modifiers & Tenses',
        readTimeMinutes: 18,
        difficulty: 'Beginner',
        marksWeightage: '12-16% in Verbal Ability (TCS, Infosys, CAT, GMAT)',
        recommendedFor: ['TCS NQT Verbal', 'Infosys Verbal Ability', 'Wipro English Test', 'Cognizant', 'CAT'],
        introduction: 'Subject-Verb Agreement (SVA) is the bedrock of English grammatical syntax. The rule seems deceptively simple: a singular subject requires a singular verb, while a plural subject requires a plural verb. However, test makers deliberately insert intervening prepositional phrases, correlative conjunctions, indefinite pronouns, and inverted sentence structures to camouflage the true subject.',
        learningObjectives: [
          'Isolate the true grammatical subject by mentally removing intervening parenthetical phrases.',
          'Apply the Rule of Proximity for correlative pairs: either...or, neither...nor, not only...but also.',
          'Distinguish singular from plural indefinite pronouns (each, everyone, either vs both, several, many).',
          'Handle compound subjects joined by "along with", "as well as", "together with", and "in addition to".',
          'Avoid Dangling Modifiers and Subject-Complement disagreement traps.'
        ],
        conceptualExplanation: [
          'The Core Cardinal Rule: A verb must agree with its subject in Number (singular vs plural) and Person (first, second, third). The intervening words between subject and verb do NOT affect the number of the verb.',
          'The Intervening Phrase Illusion: "The bouquet of roses (is/are) red." The subject is the singular noun "bouquet", NOT the plural object of preposition "roses". Correct: "The bouquet of roses IS red."',
          'The Asymmetric Conjunctions: When two subjects are connected by phrases like "as well as", "along with", "together with", "with", "in addition to", "accompanied by", the verb MUST agree strictly with the FIRST subject, completely ignoring the second subject.',
          'The Rule of Proximity: When subjects are joined by "or", "nor", "either...or", "neither...nor", "not only...but also", the verb agrees in number and person with the subject closest (nearest) to it.'
        ],
        fundamentalDefinitions: [
          {
            term: 'Subject',
            definition: 'The person, place, thing, or concept that performs the action or is described by the predicate.'
          },
          {
            term: 'Predicate',
            definition: 'The part of a sentence containing a verb and stating something about the subject.'
          },
          {
            term: 'Intervening Phrase',
            definition: 'Prepositional or modifier clauses situated between the subject and verb that do not alter grammatical number.'
          }
        ],
        typesAndClassifications: [
          {
            title: 'Intervening Prepositional Clutter',
            description: 'Phrases starting with of, in, on, at, with separating the subject from the verb.',
            examples: 'The quality of these mangoes is (not are) exceptional.'
          },
          {
            title: 'Correlative Conjunctions (Nearest Subject Rule)',
            description: 'Either A or B; Neither A nor B; Not only A but also B.',
            examples: 'Neither the manager nor the employees were (plural because employees is nearest) present.'
          },
          {
            title: 'Indefinite Pronouns (Inherently Singular)',
            description: 'Each, every, everyone, someone, anybody, nobody, neither, either.',
            examples: 'Each of the participants was (not were) given a certificate.'
          },
          {
            title: 'Collective Nouns (Singular vs Plural in Notion)',
            description: 'Jury, committee, fleet, team, government acting as a unified whole vs divided individuals.',
            examples: 'The jury has reached its verdict (unified) vs The jury are divided in their opinions (fractional).'
          }
        ],
        importantFormulas: [
          {
            name: 'First Subject Rule (Asymmetric Additives)',
            formula: 'Subject 1 + (as well as / along with / together with / in addition to) + Subject 2 => Verb agrees with Subject 1',
            explanation: 'The additive phrase is parenthetical and grammatically ignored.',
            whereUsed: 'Standard corporate sentence correction tests.'
          },
          {
            name: 'Rule of Proximity',
            formula: 'Either S1 or S2 / Neither S1 nor S2 => Verb agrees with S2 (the nearer subject)',
            explanation: 'Verb matches the neighboring subject.',
            whereUsed: 'Disjunctive correlative constructions.'
          },
          {
            name: 'SANAM Pronouns (Variable Agreement)',
            formula: 'Some, Any, None, All, Most => Verb agrees with the noun in the prepositional phrase "of the [noun]"',
            explanation: 'If the object of "of" is countable plural, verb is plural; if uncountable, verb is singular.',
            whereUsed: 'Quantity and fraction sentences.'
          }
        ],
        formulaExplanations: [
          'Proof of "None" Agreement: In modern English, "none" means "not any" or "no part of". When followed by an uncountable noun ("None of the toxic waste has been removed"), it is singular. When followed by a plural countable noun ("None of the candidates have arrived"), plural is standard and accepted in contemporary corporate and CAT exams.'
        ],
        solvedExamples: [
          {
            id: 'verb-sva-sol-1',
            problemStatement: 'Identify the error in the sentence:\n"The captain, along with his entire crew of twenty sailors, (A) / were captured by the pirates (B) / and held for a huge ransom (C) / without any provision of food. (D)"',
            givenInfo: [
              'Subject 1 = The captain (singular)',
              'Connecting phrase = "along with"',
              'Subject 2 = his entire crew of twenty sailors (plural)',
              'Verb in segment (B) = "were captured"'
            ],
            requiredCalculation: 'Locate grammatical error and correction',
            formulaSelection: 'First Subject Rule for "along with"',
            stepByStepSolution: [
              'Step 1: Identify the main grammatical subject: "The captain" is the primary noun.',
              'Step 2: Note the connector: "along with his entire crew of twenty sailors" is an additive parenthetical clause.',
              'Step 3: Apply rule: When joined by "along with", the verb must strictly agree with the first subject ("The captain").',
              'Step 4: "The captain" is singular (third-person singular).',
              'Step 5: The verb "were captured" in segment (B) is plural, which violates subject-verb agreement.',
              'Step 6: Correct verb is singular "was captured".',
              'Step 7: Segment (B) contains the error.'
            ],
            shortcutMethod: 'Bracket the additive phrase: "The captain [along with his crew] were captured" -> "The captain were captured" is obviously ungrammatical. Change "were" to "was". Error is in (B).',
            finalAnswer: 'Option B is erroneous (Replace "were captured" with "was captured")',
            whyShortcutWorks: 'Mentally deleting the bracketed parenthetical phrase leaves the bare subject directly next to the verb, exposing agreement errors instantly.'
          },
          {
            id: 'verb-sva-sol-2',
            problemStatement: 'Choose the correct form of the verb:\n"Neither the headmaster nor the assistant teachers _________ willing to accept the proposed administrative reforms."',
            givenInfo: [
              'Subject 1 = the headmaster (singular)',
              'Subject 2 = the assistant teachers (plural)',
              'Conjunction = Neither...nor'
            ],
            requiredCalculation: 'Select between "is", "was", "are", "has been"',
            formulaSelection: 'Rule of Proximity for "Neither...nor"',
            stepByStepSolution: [
              'Step 1: Identify the correlative conjunction: "Neither...nor".',
              'Step 2: Apply the Rule of Proximity: The verb must agree with the subject closest to the blank.',
              'Step 3: The subject immediately preceding the blank is "the assistant teachers".',
              'Step 4: "the assistant teachers" is plural.',
              'Step 5: Therefore, the verb must be plural: "are" (or "were").',
              'Step 6: "Neither the headmaster nor the assistant teachers are willing..."'
            ],
            shortcutMethod: 'Look right before the blank: "assistant teachers" is plural -> Choose plural verb "are".',
            finalAnswer: 'are (or were)',
            whyShortcutWorks: 'Correlative conjunctions link parallel alternatives; English syntax prioritizes acoustic agreement with the proximate noun.'
          },
          {
            id: 'verb-sva-sol-3',
            problemStatement: 'Spot the error:\n"One of the most critical factors that (A) / contributes to the success (B) / of our engineering startups (C) / is persistent innovation. (D)"',
            givenInfo: [
              'Structure: "One of the [plural noun] that [verb]..."'
            ],
            requiredCalculation: 'Validate relative pronoun agreement in (B)',
            formulaSelection: 'Relative Pronoun "that/who" Antecedent Rule',
            stepByStepSolution: [
              'Step 1: Examine the clause "that contributes to the success".',
              'Step 2: "that" is a relative pronoun. A relative pronoun refers back to its immediately preceding antecedent.',
              'Step 3: The antecedent of "that" is "the most critical factors" (plural), NOT "One".',
              'Step 4: Since the antecedent is plural ("factors"), the relative clause verb must also be plural: "contribute", NOT singular "contributes".',
              'Step 5: Note that the main verb "is persistent innovation" correctly agrees with "One".',
              'Step 6: Therefore, the error lies in segment (B): "contributes" must be "contribute".'
            ],
            shortcutMethod: 'In "One of the [Plural Noun] who/that [Verb]", the relative verb is PLURAL. Only in "The ONLY one of the..." is it singular. Error is in (B).',
            finalAnswer: 'Option B is erroneous (Replace "contributes" with "contribute")',
            whyShortcutWorks: 'The relative pronoun reflects the plural class of factors, of which one specific element is being highlighted.'
          },
          {
            id: 'verb-sva-sol-4',
            problemStatement: 'Spot the error:\n"Ten miles (A) / are a long distance (B) / to cover on foot (C) / in this scorching summer heat. (D)"',
            givenInfo: [
              'Subject = "Ten miles"',
              'Verb = "are"'
            ],
            requiredCalculation: 'Validate measurement noun agreement',
            formulaSelection: 'Unified Unit of Distance/Money/Time Rule',
            stepByStepSolution: [
              'Step 1: Observe the subject "Ten miles". While "miles" has a plural ending (-s), it designates a single unified span of distance.',
              'Step 2: Rule: Expressions of time, money, measurement, and distance, when treated as an aggregate unit or single quantity, take a singular verb.',
              'Step 3: The sentence explicitly states "a long distance" (singular complement).',
              'Step 4: The verb "are" in (B) must be singular "is": "Ten miles is a long distance to cover on foot."',
              'Step 5: Error is in segment (B).'
            ],
            shortcutMethod: 'Complement says "a long distance" (singular) -> Verb must be singular "is". Error in (B).',
            finalAnswer: 'Option B is erroneous (Replace "are" with "is")',
            whyShortcutWorks: 'The distance is conceived as a single uninterrupted journey, requiring singular conceptual agreement.'
          },
          {
            id: 'verb-sva-sol-5',
            problemStatement: 'Spot the error:\n"Bread and butter (A) / are our daily breakfast, (B) / while rice and curry (C) / is our staple dinner. (D)"',
            givenInfo: [
              'Clause 1: "Bread and butter are our daily breakfast"',
              'Clause 2: "rice and curry is our staple dinner"'
            ],
            requiredCalculation: 'Compound nouns acting as a singular conceptual pair',
            formulaSelection: 'Compound Dual-Idea Singularity Rule',
            stepByStepSolution: [
              'Step 1: Analyze "Bread and butter" in Clause 1: When two nouns express a single combined dish, idea, or unified concept, they take a singular verb.',
              'Step 2: Examples: "Bread and butter", "Rice and curry", "Slow and steady", "Time and tide".',
              'Step 3: Since "Bread and butter" represents a single meal item, the verb must be singular "is", not "are".',
              'Step 4: In Clause 2, "rice and curry is" is already correctly singular.',
              'Step 5: Therefore, the error is in segment (B): "are our daily breakfast" should be "is our daily breakfast".'
            ],
            shortcutMethod: 'Single culinary concept -> singular verb "is". Error in (B).',
            finalAnswer: 'Option B is erroneous (Replace "are" with "is")',
            whyShortcutWorks: 'When dual items are consumed or applied in combination, they merge into a single conceptual entity.'
          }
        ],
        tryYourself: {
          id: 'verb-sva-try-1',
          problemStatement: 'Fill in the blank with the grammatically correct verb:\n"Every man, woman, and child in the auditorium _________ given a commemorative badge."',
          options: [
            { id: 'A', text: 'were' },
            { id: 'B', text: 'was' },
            { id: 'C', text: 'have been' },
            { id: 'D', text: 'are' }
          ],
          correctOption: 'B',
          hint: 'When subjects are preceded by "every" or "each", the verb is always singular regardless of how many nouns are listed.',
          solution: 'When "each" or "every" precedes compound subjects connected by "and" (e.g. "Every man, woman, and child"), the syntactic focus remains on each individual one by one. The verb must strictly be singular: "was given".',
          shortcut: 'Rule: "Each / Every + Noun1, Noun2 and Noun3" takes a SINGULAR verb. Choose "was".'
        },
        shortcutTechniques: [
          {
            title: 'The Parenthetical Bracket Rule',
            formulaOrRule: 'Put brackets around everything between commas and prepositions: Subject [with/of/in...] Verb.',
            howToApply: 'Ignore everything inside the brackets and read the bare subject with the verb.',
            mentalMathExample: '"The box [of chocolates] [with shiny ribbons] is (not are) on the table."',
            timeSaved: 'Instantly cuts through long, confusing sentences.'
          },
          {
            title: 'Proximity Check for Disjunctive Pairs',
            formulaOrRule: 'For Either...or / Neither...nor, point your finger at the noun immediately before the verb.',
            howToApply: 'If that noun is plural, pick a plural verb; if singular, pick a singular verb.',
            mentalMathExample: '"Neither the teacher nor the students were..." (students is plural -> were).',
            timeSaved: 'Takes under 3 seconds.'
          },
          {
            title: '"One of the..." vs "The ONLY one of the..." Rule',
            formulaOrRule: '"One of the [Plural Noun] that/who [Plural Verb]" VS "The ONLY one of the [Plural Noun] that/who [Singular Verb]".',
            howToApply: 'Look for the word "ONLY". If present, the verb is singular; otherwise, the relative verb is plural.',
            mentalMathExample: '"He is one of the players who run fast" vs "He is the ONLY one of the players who runs fast".',
            timeSaved: 'Eliminates one of the most common high-level verbal errors.'
          }
        ],
        realLifeApplications: [
          'Professional Correspondence: Crafting flawless client proposals, executive summaries, and board reports.',
          'Legal Contracts: Avoiding contractual ambiguities where plural verbs could alter legal liability obligations.',
          'Technical Documentation: Writing clear API error logs, system specifications, and compliance standards.'
        ],
        commonMistakes: [
          {
            mistake: 'Allowing the noun in a prepositional phrase to dictate the verb (e.g. "The cost of repairs were high").',
            correction: '"Cost" is the subject, not "repairs". Correct: "The cost of repairs was high."',
            tip: 'The subject never lives inside a prepositional phrase.'
          },
          {
            mistake: 'Treating "none" as exclusively singular in all modern scenarios.',
            correction: 'In modern corporate testing, "none of the [plural countable noun]" takes a plural verb.',
            tip: 'Check what follows "none of the".'
          }
        ],
        practiceQuestions: [
          {
            id: 'pq-sva-1',
            level: 'Beginner',
            question: 'The committee _________ divided in their opinions regarding the annual budget allocation.',
            options: [
              { id: 'A', text: 'is' },
              { id: 'B', text: 'was' },
              { id: 'C', text: 'were' },
              { id: 'D', text: 'has been' }
            ],
            correctOption: 'C',
            explanation: 'The pronoun "their" and the adjective "divided" show that the committee members are acting as separate individuals, not a single unified body. Therefore, the plural verb "were" is required.',
            shortcut: 'Keyword "divided in their opinions" signals plural collective agreement -> "were".',
            companyTags: ['TCS', 'Infosys']
          }
        ],
        formulaRevisionSheet: [
          {
            category: 'Key SVA Principles',
            formulas: [
              'Singular Subject = Singular Verb (ends in -s in present tense: runs, goes, is, has)',
              'Plural Subject = Plural Verb (run, go, are, have)',
              'Asymmetric Additives (as well as, along with) => Follow Subject 1',
              'Correlative Disjunctives (either...or, neither...nor) => Follow Nearest Subject',
              'Measurement Spans (Ten miles, Fifty dollars, Five years) => Singular'
            ]
          }
        ],
        topicSummary: [
          'Isolate the true grammatical subject by mentally removing intervening phrases.',
          'For disjunctive pairs (either...or, neither...nor), the verb agrees with the closest subject.',
          'Preceding "each" or "every" always makes the verb singular.',
          'Collective nouns are singular when acting as a unified unit, but plural when divided.'
        ],
        faqs: [
          {
            question: 'Is "data" singular or plural in aptitude exams?',
            answer: 'Historically, "data" is the plural of "datum". In academic exams and GMAT, "data are" is strictly tested. In modern business English, "data is" is often accepted. In verbal tests, look for plural agreement ("These data show...").'
          }
        ]
      }
    ]
  }
];
