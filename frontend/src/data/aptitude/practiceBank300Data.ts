// 24SD311 Aptitude Practice Bank — 300 Verified Mock Questions (Units 1, 2 & 3)
// Each question carries its 4 options, exact answer option ('A'|'B'|'C'|'D'), and step-by-step explanation.

export interface PracticeBankQuestionItem {
  id: string;
  unitId: 'unit-1' | 'unit-2' | 'unit-3';
  unitNumber: 1 | 2 | 3;
  questionNumber: number;
  modeTag: 'Basic' | 'Scenario';
  topic: string;
  topicId: string;
  statement: string;
  options: [string, string, string, string];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export const PRACTICE_BANK_300: PracticeBankQuestionItem[] = [
  {
    "id": "bank-u1-q1",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 1,
    "modeTag": "Scenario",
    "topic": "Coding–Decoding",
    "topicId": "coding",
    "statement": "A log file shows the encrypted word IRKMRI. The encryption moved every letter 4 places ahead. What was the original word?",
    "options": [
      "DMFHMD",
      "FOHJOF",
      "ENGINE",
      "MVOQVM"
    ],
    "correctAnswer": "C",
    "explanation": "To decode, move every letter 4 places backward: IRKMRI → ENGINE."
  },
  {
    "id": "bank-u1-q2",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 2,
    "modeTag": "Basic",
    "topic": "Coding–Decoding",
    "topicId": "coding",
    "statement": "In a certain code, each letter is replaced by the letter 2 places ahead of it in the alphabet. How is TEAM written in this code?",
    "options": [
      "RCYK",
      "WHDP",
      "UFBN",
      "VGCO"
    ],
    "correctAnswer": "D",
    "explanation": "Move every letter 2 places forward: T→V, E→G, A→C, M→O. So TEAM is coded as VGCO."
  },
  {
    "id": "bank-u1-q3",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 3,
    "modeTag": "Scenario",
    "topic": "Coding–Decoding",
    "topicId": "coding",
    "statement": "A log file shows the encrypted word GPSYH. The encryption moved every letter 4 places ahead. What was the original word?",
    "options": [
      "BKNTC",
      "CLOUD",
      "KTWCL",
      "DMPVE"
    ],
    "correctAnswer": "B",
    "explanation": "To decode, move every letter 4 places backward: GPSYH → CLOUD."
  },
  {
    "id": "bank-u1-q4",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 4,
    "modeTag": "Scenario",
    "topic": "Coding–Decoding",
    "topicId": "coding",
    "statement": "A puzzle app writes messages using a mirror alphabet (A↔Z, B↔Y, C↔X, …). What will the word TEAM appear as in the app?",
    "options": [
      "SDZL",
      "NZVG",
      "GRNZ",
      "GVZN"
    ],
    "correctAnswer": "D",
    "explanation": "Position of a letter + position of its opposite = 27. T→G, E→V, A→Z, M→N. So the code is GVZN."
  },
  {
    "id": "bank-u1-q5",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 5,
    "modeTag": "Basic",
    "topic": "Coding–Decoding",
    "topicId": "coding",
    "statement": "In a code, every letter is replaced by its opposite letter in the alphabet (A↔Z, B↔Y, …). How is STACK written?",
    "options": [
      "PXZGH",
      "FGNPX",
      "RSZBJ",
      "HGZXP"
    ],
    "correctAnswer": "D",
    "explanation": "Position of a letter + position of its opposite = 27. S→H, T→G, A→Z, C→X, K→P. So the code is HGZXP."
  },
  {
    "id": "bank-u1-q6",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 6,
    "modeTag": "Scenario",
    "topic": "Coding–Decoding",
    "topicId": "coding",
    "statement": "A quiz gives each letter a score equal to its position in the alphabet (A=1, B=2, …, Z=26). What is the total score of the word TEAM?",
    "options": [
      "38",
      "39",
      "33",
      "78"
    ],
    "correctAnswer": "B",
    "explanation": "TEAM → 20 + 5 + 1 + 13 = 39."
  },
  {
    "id": "bank-u1-q7",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 7,
    "modeTag": "Basic",
    "topic": "Coding–Decoding",
    "topicId": "coding",
    "statement": "If A=1, B=2, …, Z=26, find the sum of the letter values of the word STACK.",
    "options": [
      "108",
      "53",
      "54",
      "59"
    ],
    "correctAnswer": "C",
    "explanation": "STACK → 19 + 20 + 1 + 3 + 11 = 54."
  },
  {
    "id": "bank-u1-q8",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 8,
    "modeTag": "Scenario",
    "topic": "Directional Sense",
    "topicId": "directional-sense",
    "statement": "A delivery executive starts from a point and walks 20 km towards North, then turns right and walks 16 km, then turns right again and walks 8 km. How far is he from the starting point?",
    "options": [
      "20 km",
      "18 km",
      "21 km",
      "10 km"
    ],
    "correctAnswer": "A",
    "explanation": "After the first and third legs, the net displacement along the North–South line is 20 − 8 = 12 km. The sideways displacement towards East is 16 km. Distance = √(12² + 16²) = 20 km."
  },
  {
    "id": "bank-u1-q9",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 9,
    "modeTag": "Basic",
    "topic": "Directional Sense",
    "topicId": "directional-sense",
    "statement": "A man starts from a point and walks 14 km towards West, then turns right and walks 16 km, then turns right again and walks 2 km. How far is he from the starting point?",
    "options": [
      "20 km",
      "25 km",
      "26 km",
      "21 km"
    ],
    "correctAnswer": "A",
    "explanation": "After the first and third legs, the net displacement along the West–East line is 14 − 2 = 12 km. The sideways displacement towards North is 16 km. Distance = √(12² + 16²) = 20 km."
  },
  {
    "id": "bank-u1-q10",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 10,
    "modeTag": "Scenario",
    "topic": "Directional Sense",
    "topicId": "directional-sense",
    "statement": "A delivery executive starts from a point and walks 18 km towards North, then turns right and walks 36 km, then turns right again and walks 3 km. How far is he from the starting point?",
    "options": [
      "49 km",
      "36 km",
      "39 km",
      "48 km"
    ],
    "correctAnswer": "C",
    "explanation": "After the first and third legs, the net displacement along the North–South line is 18 − 3 = 15 km. The sideways displacement towards East is 36 km. Distance = √(15² + 36²) = 39 km."
  },
  {
    "id": "bank-u1-q11",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 11,
    "modeTag": "Basic",
    "topic": "Directional Sense",
    "topicId": "directional-sense",
    "statement": "A man starts from a point and walks 21 km towards South, then turns right and walks 36 km, then turns right again and walks 6 km. How far is he from the starting point?",
    "options": [
      "78 km",
      "39 km",
      "38 km",
      "33 km"
    ],
    "correctAnswer": "B",
    "explanation": "After the first and third legs, the net displacement along the South–North line is 21 − 6 = 15 km. The sideways displacement towards West is 36 km. Distance = √(15² + 36²) = 39 km."
  },
  {
    "id": "bank-u1-q12",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 12,
    "modeTag": "Scenario",
    "topic": "Directional Sense",
    "topicId": "directional-sense",
    "statement": "A security guard is standing facing South. He makes an about-turn, then turns right, and finally makes an about-turn. In which direction is he facing now?",
    "options": [
      "West",
      "East",
      "North",
      "South"
    ],
    "correctAnswer": "A",
    "explanation": "Direction after each turn: South → North → East → West. So he faces West."
  },
  {
    "id": "bank-u1-q13",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 13,
    "modeTag": "Basic",
    "topic": "Directional Sense",
    "topicId": "directional-sense",
    "statement": "A person is facing South. He turns left, then turns left, and finally turns left. Which direction is he facing now?",
    "options": [
      "West",
      "East",
      "South",
      "North"
    ],
    "correctAnswer": "A",
    "explanation": "Direction after each turn: South → East → North → West. So he faces West."
  },
  {
    "id": "bank-u1-q14",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 14,
    "modeTag": "Scenario",
    "topic": "Directional Sense",
    "topicId": "directional-sense",
    "statement": "A security guard is standing facing South. He turns left, then turns right, and finally turns left. In which direction is he facing now?",
    "options": [
      "South",
      "North",
      "East",
      "West"
    ],
    "correctAnswer": "C",
    "explanation": "Direction after each turn: South → East → South → East. So he faces East."
  },
  {
    "id": "bank-u1-q15",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 15,
    "modeTag": "Scenario",
    "topic": "Blood Relations",
    "topicId": "blood-relations",
    "statement": "Revathi is Mohan's sister. Meena is Mohan's mother. Dinesh is Meena's father. Divya is Dinesh's mother. How is Revathi related to Divya?",
    "options": [
      "Great-granddaughter",
      "Daughter",
      "Niece",
      "Granddaughter"
    ],
    "correctAnswer": "A",
    "explanation": "Revathi is a child of Meena; Meena is a child of Dinesh; Dinesh is a child of Divya. So Revathi is Divya's great-granddaughter."
  },
  {
    "id": "bank-u1-q16",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 16,
    "modeTag": "Scenario",
    "topic": "Blood Relations",
    "topicId": "blood-relations",
    "statement": "Ganesh is the brother of Manoj. Manoj is the father of Lakshmi. Lakshmi is the sister of Mohan. How is Ganesh related to Mohan?",
    "options": [
      "Maternal uncle",
      "Paternal uncle",
      "Grandfather",
      "Cousin"
    ],
    "correctAnswer": "B",
    "explanation": "Manoj is the father of both Lakshmi and Mohan. Ganesh is Manoj's brother, so Ganesh is Mohan's father's brother, i.e. a paternal uncle."
  },
  {
    "id": "bank-u1-q17",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 17,
    "modeTag": "Scenario",
    "topic": "Blood Relations",
    "topicId": "blood-relations",
    "statement": "Divya (a woman) introduces Mohan saying, “He is the son of the only son of my father's father.” How is Mohan related to Divya?",
    "options": [
      "Uncle",
      "Nephew",
      "Cousin",
      "Brother"
    ],
    "correctAnswer": "D",
    "explanation": "The only son of Divya's father's father is Divya's father. Mohan is his son, so Mohan is Divya's brother."
  },
  {
    "id": "bank-u1-q18",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 18,
    "modeTag": "Basic",
    "topic": "Blood Relations",
    "topicId": "blood-relations",
    "statement": "Harish's father's sister is Sangeetha. Sangeetha's son is Ganesh. How is Ganesh related to Harish?",
    "options": [
      "Brother",
      "Nephew",
      "Uncle",
      "Cousin"
    ],
    "correctAnswer": "D",
    "explanation": "Sangeetha is Harish's paternal aunt, so Sangeetha's son Ganesh is Harish's cousin."
  },
  {
    "id": "bank-u1-q19",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 19,
    "modeTag": "Scenario",
    "topic": "Blood Relations",
    "topicId": "blood-relations",
    "statement": "Mohan is the brother of Swetha. Swetha is the daughter of Deepa. Deepa is the wife of Ganesh. How is Ganesh related to Mohan?",
    "options": [
      "Father",
      "Uncle",
      "Grandfather",
      "Brother-in-law"
    ],
    "correctAnswer": "A",
    "explanation": "Deepa is the mother of Swetha and Mohan. Ganesh is Deepa's husband, hence the father of Mohan."
  },
  {
    "id": "bank-u1-q20",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 20,
    "modeTag": "Scenario",
    "topic": "Blood Relations",
    "topicId": "blood-relations",
    "statement": "Vijay is the father of Anitha. Anitha is the sister of Deepa. Deepa is the mother of Ganesh. How is Vijay related to Ganesh?",
    "options": [
      "Maternal grandfather",
      "Paternal grandfather",
      "Father",
      "Uncle"
    ],
    "correctAnswer": "A",
    "explanation": "Vijay is the father of Deepa, and Deepa is Ganesh's mother. So Vijay is Ganesh's maternal grandfather."
  },
  {
    "id": "bank-u1-q21",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 21,
    "modeTag": "Scenario",
    "topic": "Blood Relations",
    "topicId": "blood-relations",
    "statement": "Looking at a portrait, Karthik says, “I have no brother or sister, but that man's father is my father's son.” Whose portrait is it?",
    "options": [
      "Karthik's son",
      "Karthik's nephew",
      "Karthik's brother",
      "Karthik's father"
    ],
    "correctAnswer": "A",
    "explanation": "Karthik has no siblings, so “my father's son” is Karthik himself. The man's father is Karthik, so the portrait is of Karthik's son."
  },
  {
    "id": "bank-u1-q22",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 22,
    "modeTag": "Basic",
    "topic": "Blood Relations",
    "topicId": "blood-relations",
    "statement": "Lakshmi is the wife of Naveen's brother. How is Lakshmi related to Naveen?",
    "options": [
      "Sister",
      "Sister-in-law",
      "Aunt",
      "Cousin"
    ],
    "correctAnswer": "B",
    "explanation": "The wife of one's brother is one's sister-in-law."
  },
  {
    "id": "bank-u1-q23",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 23,
    "modeTag": "Basic",
    "topic": "Blood Relations",
    "topicId": "blood-relations",
    "statement": "Meena's mother is the sister of Manoj (a man). How is Manoj related to Meena?",
    "options": [
      "Paternal uncle",
      "Maternal uncle",
      "Brother",
      "Cousin"
    ],
    "correctAnswer": "B",
    "explanation": "Manoj is the brother of Meena's mother, hence Meena's maternal uncle."
  },
  {
    "id": "bank-u1-q24",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 24,
    "modeTag": "Scenario",
    "topic": "Blood Relations",
    "topicId": "blood-relations",
    "statement": "Pointing to Deepa, Prakash (a man) says, “She is the daughter of my mother's only son.” How is Deepa related to Prakash?",
    "options": [
      "Niece",
      "Sister",
      "Daughter",
      "Mother"
    ],
    "correctAnswer": "C",
    "explanation": "Prakash's mother's only son is Prakash himself. So Deepa is the daughter of Prakash."
  },
  {
    "id": "bank-u1-q25",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 25,
    "modeTag": "Scenario",
    "topic": "Number Series & Pattern Recognition",
    "topicId": "inductive-reasoning",
    "statement": "A mobile app recorded its daily new sign-ups for five days as 9, 16, 25, 36, 49. If the trend continues, how many sign-ups are expected on day 6?",
    "options": [
      "64",
      "82",
      "65",
      "54"
    ],
    "correctAnswer": "A",
    "explanation": "The terms are the squares of 3, 4, 5, …. So the next term is 64."
  },
  {
    "id": "bank-u1-q26",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 26,
    "modeTag": "Basic",
    "topic": "Number Series & Pattern Recognition",
    "topicId": "inductive-reasoning",
    "statement": "Find the next number in the series: 5, 10, 20, 40, 80, ?",
    "options": [
      "192",
      "150",
      "160",
      "128"
    ],
    "correctAnswer": "C",
    "explanation": "Each term is 2 times the previous term. So the next term is 160."
  },
  {
    "id": "bank-u1-q27",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 27,
    "modeTag": "Scenario",
    "topic": "Number Series & Pattern Recognition",
    "topicId": "inductive-reasoning",
    "statement": "A mobile app recorded its daily new sign-ups for five days as 1, 8, 27, 64, 125. If the trend continues, how many sign-ups are expected on day 6?",
    "options": [
      "215",
      "174",
      "216",
      "258"
    ],
    "correctAnswer": "C",
    "explanation": "The terms are the cubes of 1, 2, 3, … So the next term is 216."
  },
  {
    "id": "bank-u1-q28",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 28,
    "modeTag": "Basic",
    "topic": "Number Series & Pattern Recognition",
    "topicId": "inductive-reasoning",
    "statement": "Find the next number in the series: 8, 22, 14, 26, 20, ?",
    "options": [
      "20",
      "24",
      "30",
      "31"
    ],
    "correctAnswer": "C",
    "explanation": "Two series are interleaved: odd positions go up by 6 (8, 14, 20) and even positions go up by 4 (22, 26, 30). So the next term is 30."
  },
  {
    "id": "bank-u1-q29",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 29,
    "modeTag": "Scenario",
    "topic": "Number Series & Pattern Recognition",
    "topicId": "inductive-reasoning",
    "statement": "A factory logged the output (in units) of a machine over five consecutive hours as 4, 6, 10, 16, 26. If the same pattern continues, what will be the output in the 6th hour?",
    "options": [
      "34",
      "84",
      "42",
      "41"
    ],
    "correctAnswer": "C",
    "explanation": "Each term is the sum of the two terms before it. So the next term is 42."
  },
  {
    "id": "bank-u1-q30",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 30,
    "modeTag": "Basic",
    "topic": "Number Series & Pattern Recognition",
    "topicId": "inductive-reasoning",
    "statement": "Find the next number in the series: 23, 30, 37, 44, 51, ?",
    "options": [
      "57",
      "73",
      "68",
      "58"
    ],
    "correctAnswer": "D",
    "explanation": "Each term is 7 more than the previous term (common difference 7). So the next term is 58."
  },
  {
    "id": "bank-u1-q31",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 31,
    "modeTag": "Scenario",
    "topic": "Number Series & Pattern Recognition",
    "topicId": "inductive-reasoning",
    "statement": "A mobile app recorded its daily new sign-ups for five days as 6, 10, 16, 24, 34. If the trend continues, how many sign-ups are expected on day 6?",
    "options": [
      "56",
      "50",
      "36",
      "46"
    ],
    "correctAnswer": "D",
    "explanation": "The differences are 4, 6, 8, 10, 12 — they increase by 2 each time. So the next term is 46."
  },
  {
    "id": "bank-u1-q32",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 32,
    "modeTag": "Scenario",
    "topic": "Number Series & Pattern Recognition",
    "topicId": "inductive-reasoning",
    "statement": "A coding contest displays a letter pattern on screen: E, F, H, K, O, ? . Which letter comes next?",
    "options": [
      "S",
      "U",
      "V",
      "T"
    ],
    "correctAnswer": "D",
    "explanation": "The gaps between letters increase by 1 each time (+1, +2, +3, +4, +5). The next letter is T."
  },
  {
    "id": "bank-u1-q33",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 33,
    "modeTag": "Basic",
    "topic": "Number Series & Pattern Recognition",
    "topicId": "inductive-reasoning",
    "statement": "Find the next letter in the series: C, D, F, I, M, ?",
    "options": [
      "R",
      "Q",
      "S",
      "T"
    ],
    "correctAnswer": "A",
    "explanation": "The gaps between letters increase by 1 each time (+1, +2, +3, +4, +5). The next letter is R."
  },
  {
    "id": "bank-u1-q34",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 34,
    "modeTag": "Scenario",
    "topic": "Number Series & Pattern Recognition",
    "topicId": "inductive-reasoning",
    "statement": "A coding contest displays a letter pattern on screen: C, D, F, I, M, ? . Which letter comes next?",
    "options": [
      "S",
      "R",
      "T",
      "Q"
    ],
    "correctAnswer": "B",
    "explanation": "The gaps between letters increase by 1 each time (+1, +2, +3, +4, +5). The next letter is R."
  },
  {
    "id": "bank-u1-q35",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 35,
    "modeTag": "Scenario",
    "topic": "Analogy & Classification",
    "topicId": "inductive-reasoning",
    "statement": "A calculator-like machine converts 2 into 6 and 8 into 72 using a fixed rule. What will it give for 5?",
    "options": [
      "33",
      "39",
      "27",
      "30"
    ],
    "correctAnswer": "D",
    "explanation": "The rule is: the number is multiplied by the next number (n × (n+1)). Check: 2 → 6, 8 → 72. For 5 the result is 30."
  },
  {
    "id": "bank-u1-q36",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 36,
    "modeTag": "Basic",
    "topic": "Analogy & Classification",
    "topicId": "inductive-reasoning",
    "statement": "3 : 27 :: 9 : 729 :: 2 : ?",
    "options": [
      "9",
      "8",
      "13",
      "7"
    ],
    "correctAnswer": "B",
    "explanation": "The rule is: the number is cubed. Check: 3 → 27, 9 → 729. For 2 the result is 8."
  },
  {
    "id": "bank-u1-q37",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 37,
    "modeTag": "Scenario",
    "topic": "Analogy & Classification",
    "topicId": "inductive-reasoning",
    "statement": "A calculator-like machine converts 5 into 125 and 2 into 8 using a fixed rule. What will it give for 3?",
    "options": [
      "23",
      "28",
      "27",
      "26"
    ],
    "correctAnswer": "C",
    "explanation": "The rule is: the number is cubed. Check: 5 → 125, 2 → 8. For 3 the result is 27."
  },
  {
    "id": "bank-u1-q38",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 38,
    "modeTag": "Scenario",
    "topic": "Analogy & Classification",
    "topicId": "inductive-reasoning",
    "statement": "In a reasoning test, a trainer says: “Mason is related to Wall in the same way as Tailor is related to ______.” Choose the correct word.",
    "options": [
      "Shop",
      "Cloth",
      "Needle",
      "Dress"
    ],
    "correctAnswer": "D",
    "explanation": "A mason builds a wall; a tailor makes a dress. So the answer is Dress."
  },
  {
    "id": "bank-u1-q39",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 39,
    "modeTag": "Basic",
    "topic": "Analogy & Classification",
    "topicId": "inductive-reasoning",
    "statement": "Chef : Kitchen :: Pilot : ?",
    "options": [
      "Cockpit",
      "Flight",
      "Passenger",
      "Airport"
    ],
    "correctAnswer": "A",
    "explanation": "A chef works in a kitchen; a pilot works in a cockpit. So the answer is Cockpit."
  },
  {
    "id": "bank-u1-q40",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 40,
    "modeTag": "Scenario",
    "topic": "Analogy & Classification",
    "topicId": "inductive-reasoning",
    "statement": "In a reasoning test, a trainer says: “Eye is related to See in the same way as Ear is related to ______.” Choose the correct word.",
    "options": [
      "Hear",
      "Music",
      "Head",
      "Sound"
    ],
    "correctAnswer": "A",
    "explanation": "The eye is the organ for seeing; the ear is the organ for hearing. So the answer is Hear."
  },
  {
    "id": "bank-u1-q41",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 41,
    "modeTag": "Basic",
    "topic": "Analogy & Classification",
    "topicId": "inductive-reasoning",
    "statement": "Leaf : Tree :: Petal : ?",
    "options": [
      "Flower",
      "Stem",
      "Garden",
      "Fruit"
    ],
    "correctAnswer": "A",
    "explanation": "A leaf is a part of a tree; a petal is a part of a flower. So the answer is Flower."
  },
  {
    "id": "bank-u1-q42",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 42,
    "modeTag": "Scenario",
    "topic": "Analogy & Classification",
    "topicId": "inductive-reasoning",
    "statement": "In a reasoning test, a trainer says: “Author is related to Book in the same way as Architect is related to ______.” Choose the correct word.",
    "options": [
      "Engineer",
      "Bricks",
      "Building",
      "Plan"
    ],
    "correctAnswer": "C",
    "explanation": "An author creates a book; an architect designs a building. So the answer is Building."
  },
  {
    "id": "bank-u1-q43",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 43,
    "modeTag": "Scenario",
    "topic": "Analogy & Classification",
    "topicId": "inductive-reasoning",
    "statement": "In a number game, the host shows four numbers: 67, 64, 196, 81. Which number does not follow the pattern of the others?",
    "options": [
      "67",
      "196",
      "64",
      "81"
    ],
    "correctAnswer": "A",
    "explanation": "All numbers except 67 are perfect squares; 67 is not a perfect square."
  },
  {
    "id": "bank-u1-q44",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 44,
    "modeTag": "Basic",
    "topic": "Analogy & Classification",
    "topicId": "inductive-reasoning",
    "statement": "Find the odd one out: 13, 31, 41, 143.",
    "options": [
      "41",
      "31",
      "143",
      "13"
    ],
    "correctAnswer": "C",
    "explanation": "All numbers except 143 are prime; 143 is composite."
  },
  {
    "id": "bank-u1-q45",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 45,
    "modeTag": "Scenario",
    "topic": "Analogy & Classification",
    "topicId": "inductive-reasoning",
    "statement": "In a number game, the host shows four numbers: 40, 38, 76, 52. Which number does not follow the pattern of the others?",
    "options": [
      "38",
      "52",
      "76",
      "40"
    ],
    "correctAnswer": "A",
    "explanation": "All numbers except 38 are multiples of 4; 38 ÷ 4 leaves remainder 2."
  },
  {
    "id": "bank-u1-q46",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 46,
    "modeTag": "Basic",
    "topic": "Analogy & Classification",
    "topicId": "inductive-reasoning",
    "statement": "Find the odd one out: Mango, Jasmine, Rose, Lotus.",
    "options": [
      "Rose",
      "Lotus",
      "Jasmine",
      "Mango"
    ],
    "correctAnswer": "D",
    "explanation": "Mango is a fruit; the others are flowers."
  },
  {
    "id": "bank-u1-q47",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 47,
    "modeTag": "Scenario",
    "topic": "Analogy & Classification",
    "topicId": "inductive-reasoning",
    "statement": "A teacher asks, “Which one of these does not belong with the others: Chennai, Mumbai, Colombo, Kolkata?”",
    "options": [
      "Chennai",
      "Mumbai",
      "Colombo",
      "Kolkata"
    ],
    "correctAnswer": "C",
    "explanation": "Colombo is in Sri Lanka; the others are Indian cities."
  },
  {
    "id": "bank-u1-q48",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 48,
    "modeTag": "Basic",
    "topic": "Analogy & Classification",
    "topicId": "inductive-reasoning",
    "statement": "Find the odd one out: 25, 121, 51, 169.",
    "options": [
      "121",
      "25",
      "169",
      "51"
    ],
    "correctAnswer": "D",
    "explanation": "All numbers except 51 are perfect squares; 51 is not a perfect square."
  },
  {
    "id": "bank-u1-q49",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 49,
    "modeTag": "Scenario",
    "topic": "Logical Word Sequence",
    "topicId": "logical-word-sequence",
    "statement": "A librarian arranges these books alphabetically on a shelf: Forest, Mirror, Apple, Dolphin, Valley. Which book will be the fourth from the left?",
    "options": [
      "Forest",
      "Mirror",
      "Apple",
      "Dolphin"
    ],
    "correctAnswer": "B",
    "explanation": "Dictionary order: Apple < Dolphin < Forest < Mirror < Valley. The fourth word is Mirror."
  },
  {
    "id": "bank-u1-q50",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 50,
    "modeTag": "Basic",
    "topic": "Logical Word Sequence",
    "topicId": "logical-word-sequence",
    "statement": "Arrange the words Kettle, Dolphin, Ladder, Jungle, Saddle in dictionary order. Which word comes fourth?",
    "options": [
      "Jungle",
      "Ladder",
      "Kettle",
      "Dolphin"
    ],
    "correctAnswer": "B",
    "explanation": "Dictionary order: Dolphin < Jungle < Kettle < Ladder < Saddle. The fourth word is Ladder."
  },
  {
    "id": "bank-u1-q51",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 51,
    "modeTag": "Scenario",
    "topic": "Logical Word Sequence",
    "topicId": "logical-word-sequence",
    "statement": "A librarian arranges these books alphabetically on a shelf: Apple, Garden, Kettle, Camera, Ladder. Which book will be the second from the left?",
    "options": [
      "Kettle",
      "Apple",
      "Garden",
      "Camera"
    ],
    "correctAnswer": "D",
    "explanation": "Dictionary order: Apple < Camera < Garden < Kettle < Ladder. The second word is Camera."
  },
  {
    "id": "bank-u1-q52",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 52,
    "modeTag": "Scenario",
    "topic": "Logical Word Sequence",
    "topicId": "logical-word-sequence",
    "statement": "A trainer writes the following items out of order: 1) Offer letter 2) Interview 3) Application 4) Advertisement 5) Selection. Which option gives the most logical sequence?",
    "options": [
      "5 1 4 3 2",
      "5 1 3 2 4",
      "3 5 4 1 2",
      "4 3 2 5 1"
    ],
    "correctAnswer": "D",
    "explanation": "Logical order: Advertisement → Application → Interview → Selection → Offer letter. Using the given numbers this is 4 3 2 5 1."
  },
  {
    "id": "bank-u1-q53",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 53,
    "modeTag": "Basic",
    "topic": "Logical Word Sequence",
    "topicId": "logical-word-sequence",
    "statement": "Arrange the following in a meaningful order: 1) Sell 2) Package 3) Collect raw material 4) Transport 5) Manufacture",
    "options": [
      "3 5 2 4 1",
      "1 3 2 4 5",
      "3 4 5 1 2",
      "4 5 2 3 1"
    ],
    "correctAnswer": "A",
    "explanation": "Logical order: Collect raw material → Manufacture → Package → Transport → Sell. Using the given numbers this is 3 5 2 4 1."
  },
  {
    "id": "bank-u1-q54",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 54,
    "modeTag": "Scenario",
    "topic": "Logical Word Sequence",
    "topicId": "logical-word-sequence",
    "statement": "A trainer writes the following items out of order: 1) Flower 2) Plant 3) Germination 4) Seed 5) Fruit. Which option gives the most logical sequence?",
    "options": [
      "4 3 2 1 5",
      "1 2 4 3 5",
      "1 5 4 2 3",
      "4 1 5 2 3"
    ],
    "correctAnswer": "A",
    "explanation": "Logical order: Seed → Germination → Plant → Flower → Fruit. Using the given numbers this is 4 3 2 1 5."
  },
  {
    "id": "bank-u1-q55",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 55,
    "modeTag": "Basic",
    "topic": "Logical Word Sequence",
    "topicId": "logical-word-sequence",
    "statement": "Arrange the following in a meaningful order: 1) Month 2) Year 3) Decade 4) Day 5) Century",
    "options": [
      "2 5 1 3 4",
      "4 1 2 3 5",
      "5 1 2 3 4",
      "4 5 2 1 3"
    ],
    "correctAnswer": "B",
    "explanation": "Logical order: Day → Month → Year → Decade → Century. Using the given numbers this is 4 1 2 3 5."
  },
  {
    "id": "bank-u1-q56",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 56,
    "modeTag": "Scenario",
    "topic": "Ranking, Ordering & Selection Decision Tables",
    "topicId": "selection-tables",
    "statement": "In a class test, Lakshmi ranks 12th from the top and 10th from the bottom. How many students wrote the test?",
    "options": [
      "42",
      "27",
      "21",
      "23"
    ],
    "correctAnswer": "C",
    "explanation": "Total = (rank from top) + (rank from bottom) − 1 = 12 + 10 − 1 = 21."
  },
  {
    "id": "bank-u1-q57",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 57,
    "modeTag": "Basic",
    "topic": "Ranking, Ordering & Selection Decision Tables",
    "topicId": "selection-tables",
    "statement": "In a row of 32 students, Revathi is 14th from the left. What is Revathi's position from the right?",
    "options": [
      "19",
      "20",
      "17",
      "21"
    ],
    "correctAnswer": "A",
    "explanation": "Position from the other end = total − position + 1 = 32 − 14 + 1 = 19."
  },
  {
    "id": "bank-u1-q58",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 58,
    "modeTag": "Scenario",
    "topic": "Ranking, Ordering & Selection Decision Tables",
    "topicId": "selection-tables",
    "statement": "In a line, Mohan is 8th from the left and Divya is 9th from the right. After they exchange places, Mohan becomes 37th from the left. How many people are in the line?",
    "options": [
      "41",
      "44",
      "35",
      "45"
    ],
    "correctAnswer": "D",
    "explanation": "After the exchange, the first person occupies the second person's old place, which is 37th from the left and 9th from the right. Total = 37 + 9 − 1 = 45."
  },
  {
    "id": "bank-u1-q59",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 59,
    "modeTag": "Basic",
    "topic": "Ranking, Ordering & Selection Decision Tables",
    "topicId": "selection-tables",
    "statement": "In a row of 37 persons, A is 5th from the left and B is 9th from the right. How many persons are between A and B?",
    "options": [
      "28",
      "23",
      "22",
      "25"
    ],
    "correctAnswer": "B",
    "explanation": "Persons between = total − (position from left of A) − (position from right of B) = 37 − 5 − 9 = 23."
  },
  {
    "id": "bank-u1-q60",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 60,
    "modeTag": "Scenario",
    "topic": "Ranking, Ordering & Selection Decision Tables",
    "topicId": "selection-tables",
    "statement": "In a line, Prakash is 12th from the left and Naveen is 9th from the right. After they exchange places, Prakash becomes 30th from the left. How many people are in the line?",
    "options": [
      "38",
      "47",
      "41",
      "35"
    ],
    "correctAnswer": "A",
    "explanation": "After the exchange, the first person occupies the second person's old place, which is 30th from the left and 9th from the right. Total = 30 + 9 − 1 = 38."
  },
  {
    "id": "bank-u1-q61",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 61,
    "modeTag": "Scenario",
    "topic": "Ranking, Ordering & Selection Decision Tables",
    "topicId": "selection-tables",
    "statement": "In a group of 5 friends: Harish is heavier than Naveen. Manoj is heavier than Vijay. Vijay is heavier than Harish. Naveen is heavier than Ravi. Who is in the middle when arranged by weight?",
    "options": [
      "Manoj",
      "Naveen",
      "Vijay",
      "Harish"
    ],
    "correctAnswer": "D",
    "explanation": "Arranging from highest to lowest: Manoj > Vijay > Harish > Naveen > Ravi. So the answer is Harish."
  },
  {
    "id": "bank-u1-q62",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 62,
    "modeTag": "Basic",
    "topic": "Ranking, Ordering & Selection Decision Tables",
    "topicId": "selection-tables",
    "statement": "Kavya is heavier than Divya. Vijay is heavier than Kavya. Divya is heavier than Manoj. Who is the lightest?",
    "options": [
      "Kavya",
      "Vijay",
      "Manoj",
      "Divya"
    ],
    "correctAnswer": "C",
    "explanation": "Arranging from highest to lowest: Vijay > Kavya > Divya > Manoj. So the answer is Manoj."
  },
  {
    "id": "bank-u1-q63",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 63,
    "modeTag": "Scenario",
    "topic": "Ranking, Ordering & Selection Decision Tables",
    "topicId": "selection-tables",
    "statement": "In a group of 5 friends: Vijay is heavier than Revathi. Ganesh is heavier than Vijay. Mohan is heavier than Ganesh. Revathi is heavier than Suresh. Who is in the middle when arranged by weight?",
    "options": [
      "Revathi",
      "Mohan",
      "Vijay",
      "Ganesh"
    ],
    "correctAnswer": "C",
    "explanation": "Arranging from highest to lowest: Mohan > Ganesh > Vijay > Revathi > Suresh. So the answer is Vijay."
  },
  {
    "id": "bank-u1-q64",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 64,
    "modeTag": "Basic",
    "topic": "Ranking, Ordering & Selection Decision Tables",
    "topicId": "selection-tables",
    "statement": "Janani is heavier than Divya. Meena is heavier than Janani. Divya is heavier than Bala. Bala is heavier than Karthik. Who is the lightest?",
    "options": [
      "Divya",
      "Janani",
      "Karthik",
      "Meena"
    ],
    "correctAnswer": "C",
    "explanation": "Arranging from highest to lowest: Meena > Janani > Divya > Bala > Karthik. So the answer is Karthik."
  },
  {
    "id": "bank-u1-q65",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 65,
    "modeTag": "Scenario",
    "topic": "Ranking, Ordering & Selection Decision Tables",
    "topicId": "selection-tables",
    "statement": "In a group of 5 friends: Karthik is taller than Revathi. Naveen is taller than Karthik. Suresh is taller than Nithya. Revathi is taller than Suresh. Who is in the middle when arranged by height?",
    "options": [
      "Karthik",
      "Suresh",
      "Naveen",
      "Revathi"
    ],
    "correctAnswer": "D",
    "explanation": "Arranging from highest to lowest: Naveen > Karthik > Revathi > Suresh > Nithya. So the answer is Revathi."
  },
  {
    "id": "bank-u1-q66",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 66,
    "modeTag": "Basic",
    "topic": "Ranking, Ordering & Selection Decision Tables",
    "topicId": "selection-tables",
    "statement": "Naveen is heavier than Anitha. Bala is heavier than Deepa. Deepa is heavier than Naveen. Who is the lightest?",
    "options": [
      "Deepa",
      "Bala",
      "Anitha",
      "Naveen"
    ],
    "correctAnswer": "C",
    "explanation": "Arranging from highest to lowest: Bala > Deepa > Naveen > Anitha. So the answer is Anitha."
  },
  {
    "id": "bank-u1-q67",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 67,
    "modeTag": "Scenario",
    "topic": "Ranking, Ordering & Selection Decision Tables",
    "topicId": "selection-tables",
    "statement": "A company shortlists a candidate only if ALL three conditions hold: (i) age between 22 and 27 years (inclusive), (ii) at least 65% marks, (iii) knows Python. Candidates: Sangeetha – 25 yrs, 80%, Python: No; Priya – 28 yrs, 70%, Python: Yes; Suresh – 26 yrs, 92%, Python: No; Vijay – 25 yrs, 67%, Python: Yes. Who is shortlisted?",
    "options": [
      "Sangeetha",
      "Vijay",
      "Suresh",
      "Priya"
    ],
    "correctAnswer": "B",
    "explanation": "Vijay satisfies all three conditions. Others fail: Sangeetha does not know Python; Priya fails the age rule (28 years); Suresh does not know Python."
  },
  {
    "id": "bank-u1-q68",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 68,
    "modeTag": "Scenario",
    "topic": "Ranking, Ordering & Selection Decision Tables",
    "topicId": "selection-tables",
    "statement": "A company shortlists a candidate only if ALL three conditions hold: (i) age between 23 and 28 years (inclusive), (ii) at least 65% marks, (iii) knows Python. Candidates: Janani – 26 yrs, 71%, Python: No; Karthik – 27 yrs, 62%, Python: Yes; Harish – 24 yrs, 68%, Python: Yes; Anitha – 28 yrs, 61%, Python: Yes. Who is shortlisted?",
    "options": [
      "Janani",
      "Karthik",
      "Harish",
      "Anitha"
    ],
    "correctAnswer": "C",
    "explanation": "Harish satisfies all three conditions. Others fail: Janani does not know Python; Karthik fails the marks rule (62%); Anitha fails the marks rule (61%)."
  },
  {
    "id": "bank-u1-q69",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 69,
    "modeTag": "Scenario",
    "topic": "Ranking, Ordering & Selection Decision Tables",
    "topicId": "selection-tables",
    "statement": "A company shortlists a candidate only if ALL three conditions hold: (i) age between 22 and 26 years (inclusive), (ii) at least 60% marks, (iii) knows Python. Candidates: Arun – 24 yrs, 54%, Python: Yes; Bala – 26 yrs, 51%, Python: Yes; Lakshmi – 22 yrs, 90%, Python: Yes; Karthik – 28 yrs, 85%, Python: Yes. Who is shortlisted?",
    "options": [
      "Lakshmi",
      "Arun",
      "Karthik",
      "Bala"
    ],
    "correctAnswer": "A",
    "explanation": "Lakshmi satisfies all three conditions. Others fail: Arun fails the marks rule (54%); Bala fails the marks rule (51%); Karthik fails the age rule (28 years)."
  },
  {
    "id": "bank-u1-q70",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 70,
    "modeTag": "Scenario",
    "topic": "Deductive Reasoning (Syllogisms)",
    "topicId": "deductive-reasoning",
    "statement": "Consider the following statements. Some doctors are scientists. All scientists are graduates. Conclusions: I. Some doctors are graduates. II. All doctors are graduates. Which of the following is correct?",
    "options": [
      "Only conclusion I follows",
      "Only conclusion II follows",
      "Both I and II follow",
      "Neither I nor II follows"
    ],
    "correctAnswer": "A",
    "explanation": "The doctors that are scientists are also graduates, so some doctors are graduates (I). But other doctors may not be scientists, so II is not certain."
  },
  {
    "id": "bank-u1-q71",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 71,
    "modeTag": "Basic",
    "topic": "Deductive Reasoning (Syllogisms)",
    "topicId": "deductive-reasoning",
    "statement": "Statements: All roses are flowers. No flowers are plants. Conclusions: I. No roses are plants. II. Some roses are not plants. Which of the following is correct?",
    "options": [
      "Only conclusion I follows",
      "Only conclusion II follows",
      "Both I and II follow",
      "Neither I nor II follows"
    ],
    "correctAnswer": "C",
    "explanation": "All roses are among the flowers, and no flowers are plants. So no roses are plants (I), and therefore some roses are not plants (II)."
  },
  {
    "id": "bank-u1-q72",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 72,
    "modeTag": "Scenario",
    "topic": "Deductive Reasoning (Syllogisms)",
    "topicId": "deductive-reasoning",
    "statement": "Consider the following statements. Some pens are instruments. No instruments are tools. Conclusions: I. Some pens are not tools. II. No pens are tools. Which of the following is correct?",
    "options": [
      "Only conclusion I follows",
      "Only conclusion II follows",
      "Both I and II follow",
      "Neither I nor II follows"
    ],
    "correctAnswer": "A",
    "explanation": "Those pens that are instruments cannot be tools, so some pens are not tools (I). Other pens may be tools, so II is not certain."
  },
  {
    "id": "bank-u1-q73",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 73,
    "modeTag": "Basic",
    "topic": "Deductive Reasoning (Syllogisms)",
    "topicId": "deductive-reasoning",
    "statement": "Statements: All trains are vehicles. All vehicles are carriers. Conclusions: I. All trains are carriers. II. Some carriers are trains. Which of the following is correct?",
    "options": [
      "Only conclusion I follows",
      "Only conclusion II follows",
      "Both I and II follow",
      "Neither I nor II follows"
    ],
    "correctAnswer": "C",
    "explanation": "Every one of the trains is among the vehicles, and every one of the vehicles is among the carriers; so all trains are carriers (I). Since some trains exist, at least some carriers are trains (II)."
  },
  {
    "id": "bank-u1-q74",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 74,
    "modeTag": "Scenario",
    "topic": "Deductive Reasoning (Syllogisms)",
    "topicId": "deductive-reasoning",
    "statement": "Consider the following statements. No students are learners. All readers are students. Conclusions: I. No readers are learners. II. Some readers are learners. Which of the following is correct?",
    "options": [
      "Only conclusion I follows",
      "Only conclusion II follows",
      "Both I and II follow",
      "Neither I nor II follows"
    ],
    "correctAnswer": "A",
    "explanation": "All readers are among the students, and none of the students are learners; so no readers are learners (I). II contradicts this."
  },
  {
    "id": "bank-u1-q75",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 75,
    "modeTag": "Basic",
    "topic": "Deductive Reasoning (Syllogisms)",
    "topicId": "deductive-reasoning",
    "statement": "Statements: All pens are instruments. Some instruments are tools. Conclusions: I. Some pens are tools. II. Some tools are instruments. Which of the following is correct?",
    "options": [
      "Only conclusion I follows",
      "Only conclusion II follows",
      "Both I and II follow",
      "Neither I nor II follows"
    ],
    "correctAnswer": "B",
    "explanation": "The instruments that are tools need not be pens, so I does not follow. “Some instruments are tools” gives “Some tools are instruments” by conversion, so II follows."
  },
  {
    "id": "bank-u1-q76",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 76,
    "modeTag": "Scenario",
    "topic": "Deductive Reasoning (Syllogisms)",
    "topicId": "deductive-reasoning",
    "statement": "Consider the following statements. All doctors are scientists. Some graduates are not scientists. Conclusions: I. Some graduates are not doctors. II. Some doctors are not graduates. Which of the following is correct?",
    "options": [
      "Only conclusion I follows",
      "Only conclusion II follows",
      "Both I and II follow",
      "Neither I nor II follows"
    ],
    "correctAnswer": "A",
    "explanation": "Any of the graduates that are not scientists cannot be among the doctors (all doctors are scientists), so I follows. II is not forced."
  },
  {
    "id": "bank-u1-q77",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 77,
    "modeTag": "Scenario",
    "topic": "Puzzles & Objective Reasoning",
    "topicId": "puzzles",
    "statement": "A manager says, “The day after tomorrow is Thursday.” What day was yesterday?",
    "options": [
      "Thursday",
      "Monday",
      "Tuesday",
      "Wednesday"
    ],
    "correctAnswer": "B",
    "explanation": "Day after tomorrow = Thursday, so today = Tuesday, and yesterday = Monday."
  },
  {
    "id": "bank-u1-q78",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 78,
    "modeTag": "Basic",
    "topic": "Puzzles & Objective Reasoning",
    "topicId": "puzzles",
    "statement": "Today is Thursday. What day of the week will it be after 108 days?",
    "options": [
      "Tuesday",
      "Sunday",
      "Wednesday",
      "Monday"
    ],
    "correctAnswer": "B",
    "explanation": "108 ÷ 7 leaves remainder 3. Thursday + 3 day(s) = Sunday."
  },
  {
    "id": "bank-u1-q79",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 79,
    "modeTag": "Scenario",
    "topic": "Puzzles & Objective Reasoning",
    "topicId": "puzzles",
    "statement": "In a month, the 4th falls on a Monday. An interview is scheduled on the 30th of the same month. Which day is the interview?",
    "options": [
      "Tuesday",
      "Wednesday",
      "Monday",
      "Saturday"
    ],
    "correctAnswer": "D",
    "explanation": "Gap = 30 − 4 = 26 days; 26 mod 7 = 5. Monday + 5 = Saturday."
  },
  {
    "id": "bank-u1-q80",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 80,
    "modeTag": "Basic",
    "topic": "Puzzles & Objective Reasoning",
    "topicId": "puzzles",
    "statement": "If the day after tomorrow is Saturday, what was the day yesterday?",
    "options": [
      "Thursday",
      "Wednesday",
      "Tuesday",
      "Monday"
    ],
    "correctAnswer": "B",
    "explanation": "Day after tomorrow = Saturday, so today = Thursday, and yesterday = Wednesday."
  },
  {
    "id": "bank-u1-q81",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 81,
    "modeTag": "Scenario",
    "topic": "Puzzles & Objective Reasoning",
    "topicId": "puzzles",
    "statement": "On a farm there are cows and hens. Together they have 27 heads and 86 legs. How many cows are there?",
    "options": [
      "32",
      "26",
      "16",
      "14"
    ],
    "correctAnswer": "C",
    "explanation": "If all were hens, legs = 2 × 27 = 54. Extra legs = 86 − 54 = 32; each cow adds 2 extra legs, so cows = 16."
  },
  {
    "id": "bank-u1-q82",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 82,
    "modeTag": "Basic",
    "topic": "Puzzles & Objective Reasoning",
    "topicId": "puzzles",
    "statement": "A group of cows and hens has 34 heads and 96 legs in total. Find the number of cows.",
    "options": [
      "19",
      "24",
      "14",
      "4"
    ],
    "correctAnswer": "C",
    "explanation": "If all were hens, legs = 2 × 34 = 68. Extra legs = 96 − 68 = 28; each cow adds 2 extra legs, so cows = 14."
  },
  {
    "id": "bank-u1-q83",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 83,
    "modeTag": "Scenario",
    "topic": "Puzzles & Objective Reasoning",
    "topicId": "puzzles",
    "statement": "On a farm there are cows and hens. Together they have 14 heads and 38 legs. How many cows are there?",
    "options": [
      "15",
      "7",
      "4",
      "5"
    ],
    "correctAnswer": "D",
    "explanation": "If all were hens, legs = 2 × 14 = 28. Extra legs = 38 − 28 = 10; each cow adds 2 extra legs, so cows = 5."
  },
  {
    "id": "bank-u1-q84",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 84,
    "modeTag": "Scenario",
    "topic": "Puzzles & Objective Reasoning",
    "topicId": "puzzles",
    "statement": "A knockout tournament has 9 teams; the loser of every match is eliminated. How many matches are needed to decide the champion?",
    "options": [
      "8",
      "7",
      "13",
      "16"
    ],
    "correctAnswer": "A",
    "explanation": "Each match eliminates exactly one team; to leave one champion, 9 − 1 = 8 teams must be eliminated."
  },
  {
    "id": "bank-u1-q85",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 85,
    "modeTag": "Basic",
    "topic": "Puzzles & Objective Reasoning",
    "topicId": "puzzles",
    "statement": "10 teams play each other twice. Find the total number of matches.",
    "options": [
      "100",
      "90",
      "95",
      "80"
    ],
    "correctAnswer": "B",
    "explanation": "Single round-robin gives n(n−1)/2 = 45; double that for two rounds = 90."
  },
  {
    "id": "bank-u1-q86",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 86,
    "modeTag": "Scenario",
    "topic": "Puzzles & Objective Reasoning",
    "topicId": "puzzles",
    "statement": "At a meeting, 15 colleagues greet each other and every pair shakes hands exactly once. How many handshakes take place?",
    "options": [
      "125",
      "135",
      "105",
      "110"
    ],
    "correctAnswer": "C",
    "explanation": "Handshakes = n(n−1)/2 = 15×14/2 = 105."
  },
  {
    "id": "bank-u1-q87",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 87,
    "modeTag": "Scenario",
    "topic": "Data Sufficiency",
    "topicId": "data-sufficiency",
    "statement": "What is the area of a square plot? I. The plot has three entrances. II. The perimeter of the plot is 32 m and it is square.",
    "options": [
      "Statement I alone is sufficient",
      "Statement II alone is sufficient",
      "Both statements together are required",
      "Even both statements together are not sufficient"
    ],
    "correctAnswer": "B",
    "explanation": "Side = 32/4 = 8 m, so area = 64 m². The statement about entrances is irrelevant."
  },
  {
    "id": "bank-u1-q88",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 88,
    "modeTag": "Basic",
    "topic": "Data Sufficiency",
    "topicId": "data-sufficiency",
    "statement": "What is the total cost of 10 notebooks? I. Each notebook costs Rs. 45. II. The shop remains open from 9 am to 9 pm.",
    "options": [
      "Statement I alone is sufficient",
      "Statement II alone is sufficient",
      "Both statements together are required",
      "Even both statements together are not sufficient"
    ],
    "correctAnswer": "A",
    "explanation": "Cost = 10 × 45 = Rs. 450; the shop timing is irrelevant."
  },
  {
    "id": "bank-u1-q89",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 89,
    "modeTag": "Scenario",
    "topic": "Data Sufficiency",
    "topicId": "data-sufficiency",
    "statement": "What is the present age of Divya? I. Divya is 4 times as old as Divya's brother. II. The brother is 13 years old.",
    "options": [
      "Statement I alone is sufficient",
      "Statement II alone is sufficient",
      "Both statements together are required",
      "Even both statements together are not sufficient"
    ],
    "correctAnswer": "C",
    "explanation": "I gives only a ratio and II gives only the brother's age. Together: 4 × 13 = 52 years."
  },
  {
    "id": "bank-u1-q90",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 90,
    "modeTag": "Basic",
    "topic": "Data Sufficiency",
    "topicId": "data-sufficiency",
    "statement": "How many students are in a class? I. 40% of the students are girls. II. There are 16 girls in the class.",
    "options": [
      "Statement I alone is sufficient",
      "Statement II alone is sufficient",
      "Both statements together are required",
      "Even both statements together are not sufficient"
    ],
    "correctAnswer": "C",
    "explanation": "I gives only a percentage; II gives only a count. Together: 16 ÷ 40% = 40 students."
  },
  {
    "id": "bank-u1-q91",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 91,
    "modeTag": "Scenario",
    "topic": "Data Sufficiency",
    "topicId": "data-sufficiency",
    "statement": "What was the average speed of a bus? I. The bus travelled 150 km. II. The route had 4 stops.",
    "options": [
      "Statement I alone is sufficient",
      "Statement II alone is sufficient",
      "Both statements together are required",
      "Even both statements together are not sufficient"
    ],
    "correctAnswer": "D",
    "explanation": "Average speed = distance ÷ time. The time taken is not given in either statement, so the question cannot be answered."
  },
  {
    "id": "bank-u1-q92",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 92,
    "modeTag": "Scenario",
    "topic": "Abductive & Inductive Reasoning",
    "topicId": "inductive-reasoning",
    "statement": "An office printer prints blank pages even though documents are sent correctly and the print head is working. What is the most probable reason?",
    "options": [
      "The computer screen is dim",
      "The documents are too long",
      "The toner/ink cartridge is empty",
      "The paper tray is too wide"
    ],
    "correctAnswer": "C",
    "explanation": "If data reaches the printer and the mechanics work, an empty cartridge is the likeliest reason for blank output."
  },
  {
    "id": "bank-u1-q93",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 93,
    "modeTag": "Scenario",
    "topic": "Abductive & Inductive Reasoning",
    "topicId": "inductive-reasoning",
    "statement": "A company's website becomes very slow every Monday at 9 AM, when all employees log in. What best explains this?",
    "options": [
      "Employees type too slowly",
      "The internet is slow only on Mondays by nature",
      "The website's logo is too large",
      "The server is overloaded by many simultaneous users"
    ],
    "correctAnswer": "D",
    "explanation": "A load spike at the exact time everyone logs in points to server overload."
  },
  {
    "id": "bank-u1-q94",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 94,
    "modeTag": "Scenario",
    "topic": "Abductive & Inductive Reasoning",
    "topicId": "inductive-reasoning",
    "statement": "A student who normally scores well failed a surprise test. He had missed the whole previous week because of fever. What best explains the result?",
    "options": [
      "He forgot his name",
      "Surprise tests are always difficult",
      "He missed the lessons taught that week",
      "The test paper was printed in colour"
    ],
    "correctAnswer": "C",
    "explanation": "Missing a week of classes directly explains weak performance on topics taught then."
  },
  {
    "id": "bank-u1-q95",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 95,
    "modeTag": "Scenario",
    "topic": "Abductive & Inductive Reasoning",
    "topicId": "inductive-reasoning",
    "statement": "After installing a new app, a phone battery that used to last a day now drains in two hours. What is the best explanation?",
    "options": [
      "The new app keeps running heavily in the background",
      "The phone's screen became bigger",
      "Phones always lose battery over time suddenly",
      "The charger cable changed colour"
    ],
    "correctAnswer": "A",
    "explanation": "The change began exactly with the new app, so heavy background activity is the most direct explanation."
  },
  {
    "id": "bank-u1-q96",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 96,
    "modeTag": "Scenario",
    "topic": "Abductive & Inductive Reasoning",
    "topicId": "inductive-reasoning",
    "statement": "A shopkeeper notices that ice-cream sales doubled while umbrella sales dropped sharply over a week. What best explains this?",
    "options": [
      "It rained heavily all week",
      "Ice-cream became cheaper than umbrellas",
      "Customers lost interest in umbrellas by chance",
      "The weather turned hot and dry"
    ],
    "correctAnswer": "D",
    "explanation": "Hot, dry weather increases demand for ice-cream and reduces demand for umbrellas."
  },
  {
    "id": "bank-u1-q97",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 97,
    "modeTag": "Scenario",
    "topic": "Abductive & Inductive Reasoning",
    "topicId": "inductive-reasoning",
    "statement": "Five flights of the same airline on Mondays have all arrived 30 minutes late. What is the most reasonable inductive conclusion?",
    "options": [
      "The airline owns only five flights",
      "Monday flights of this airline are likely to be late",
      "Every flight of every airline is late",
      "The airline will never be on time"
    ],
    "correctAnswer": "B",
    "explanation": "Induction generalises cautiously from repeated observations; it concludes a probable pattern, not an absolute claim."
  },
  {
    "id": "bank-u1-q98",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 98,
    "modeTag": "Scenario",
    "topic": "Abductive & Inductive Reasoning",
    "topicId": "inductive-reasoning",
    "statement": "In 15 separate surveys, people who drank coffee after 8 PM reported poor sleep. What is the best conclusion?",
    "options": [
      "Surveys are never reliable",
      "Sleep problems are caused only by coffee",
      "Coffee makes everybody sleep well",
      "Late-evening coffee probably affects sleep"
    ],
    "correctAnswer": "D",
    "explanation": "A repeated association supports a probable link, not a proven or exclusive cause."
  },
  {
    "id": "bank-u1-q99",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 99,
    "modeTag": "Scenario",
    "topic": "Abductive & Inductive Reasoning",
    "topicId": "inductive-reasoning",
    "statement": "In 10 tosses, a coin landed heads 9 times. What is the most reasonable inference?",
    "options": [
      "The coin may be biased towards heads, and more tests are needed",
      "The coin can never land tails",
      "The coin is certainly fair",
      "The next toss must be tails"
    ],
    "correctAnswer": "A",
    "explanation": "A skewed result suggests possible bias but is not conclusive; further trials are needed."
  },
  {
    "id": "bank-u1-q100",
    "unitId": "unit-1",
    "unitNumber": 1,
    "questionNumber": 100,
    "modeTag": "Scenario",
    "topic": "Abductive & Inductive Reasoning",
    "topicId": "inductive-reasoning",
    "statement": "Six students who used a practice app for 30 days each improved by more than 10 marks. What is the best inference?",
    "options": [
      "The app is likely to help students improve",
      "Students improve only through apps",
      "The app has no effect",
      "The app guarantees 10 extra marks for all"
    ],
    "correctAnswer": "A",
    "explanation": "A consistent outcome across users supports a likely benefit, not a guarantee."
  },
  {
    "id": "bank-u2-q1",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 1,
    "modeTag": "Scenario",
    "topic": "Divisibility",
    "topicId": "divisibility",
    "statement": "A warehouse packs items into cartons of 3 with none left over. Which of these stock counts can be packed exactly?",
    "options": [
      "1110",
      "1112",
      "1111",
      "1109"
    ],
    "correctAnswer": "A",
    "explanation": "A number is divisible by 3 if the sum of its digits is divisible by 3. Digit sum of 1110 = 3, which is divisible by 3."
  },
  {
    "id": "bank-u2-q2",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 2,
    "modeTag": "Basic",
    "topic": "Divisibility",
    "topicId": "divisibility",
    "statement": "Which of the following numbers is divisible by 8?",
    "options": [
      "4156",
      "4153",
      "4157",
      "4152"
    ],
    "correctAnswer": "D",
    "explanation": "A number is divisible by 8 if its last three digits form a number divisible by 8. Last three digits = 152, and 152 ÷ 8 = 19."
  },
  {
    "id": "bank-u2-q3",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 3,
    "modeTag": "Scenario",
    "topic": "Divisibility",
    "topicId": "divisibility",
    "statement": "A warehouse packs items into cartons of 6 with none left over. Which of these stock counts can be packed exactly?",
    "options": [
      "2684",
      "2682",
      "2686",
      "2685"
    ],
    "correctAnswer": "B",
    "explanation": "A number is divisible by 6 if it is even and the sum of its digits is divisible by 3. 2682 is even and its digit sum 18 is divisible by 3."
  },
  {
    "id": "bank-u2-q4",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 4,
    "modeTag": "Basic",
    "topic": "Divisibility",
    "topicId": "divisibility",
    "statement": "Which of the following numbers is divisible by 11?",
    "options": [
      "6034",
      "6028",
      "6031",
      "6033"
    ],
    "correctAnswer": "B",
    "explanation": "A number is divisible by 11 if (sum of digits at odd places) − (sum of digits at even places) is 0 or a multiple of 11. Sum at odd places = 8, sum at even places = 8; difference = 0, a multiple of 11."
  },
  {
    "id": "bank-u2-q5",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 5,
    "modeTag": "Scenario",
    "topic": "Divisibility",
    "topicId": "divisibility",
    "statement": "A warehouse packs items into cartons of 11 with none left over. Which of these stock counts can be packed exactly?",
    "options": [
      "2354",
      "2357",
      "2359",
      "2360"
    ],
    "correctAnswer": "A",
    "explanation": "A number is divisible by 11 if (sum of digits at odd places) − (sum of digits at even places) is 0 or a multiple of 11. Sum at odd places = 7, sum at even places = 7; difference = 0, a multiple of 11."
  },
  {
    "id": "bank-u2-q6",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 6,
    "modeTag": "Basic",
    "topic": "Divisibility",
    "topicId": "divisibility",
    "statement": "Which of the following numbers is divisible by 6?",
    "options": [
      "3668",
      "3667",
      "3666",
      "3671"
    ],
    "correctAnswer": "C",
    "explanation": "A number is divisible by 6 if it is even and the sum of its digits is divisible by 3. 3666 is even and its digit sum 21 is divisible by 3."
  },
  {
    "id": "bank-u2-q7",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 7,
    "modeTag": "Scenario",
    "topic": "Divisibility",
    "topicId": "divisibility",
    "statement": "A product code is printed as 6792□ where one digit is smudged. The code must be divisible by 9. What is the missing digit?",
    "options": [
      "6",
      "5",
      "3",
      "7"
    ],
    "correctAnswer": "C",
    "explanation": "A number is divisible by 9 if the sum of its digits is divisible by 9. With 3, the number is 67923, which is divisible by 9 (67923 ÷ 9 = 7547)."
  },
  {
    "id": "bank-u2-q8",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 8,
    "modeTag": "Basic",
    "topic": "Divisibility",
    "topicId": "divisibility",
    "statement": "Find the digit that replaces □ so that 90□38 is divisible by 9.",
    "options": [
      "7",
      "5",
      "0",
      "2"
    ],
    "correctAnswer": "A",
    "explanation": "A number is divisible by 9 if the sum of its digits is divisible by 9. With 7, the number is 90738, which is divisible by 9 (90738 ÷ 9 = 10082)."
  },
  {
    "id": "bank-u2-q9",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 9,
    "modeTag": "Scenario",
    "topic": "Divisibility",
    "topicId": "divisibility",
    "statement": "A product code is printed as 1□798 where one digit is smudged. The code must be divisible by 9. What is the missing digit?",
    "options": [
      "2",
      "7",
      "5",
      "9"
    ],
    "correctAnswer": "A",
    "explanation": "A number is divisible by 9 if the sum of its digits is divisible by 9. With 2, the number is 12798, which is divisible by 9 (12798 ÷ 9 = 1422)."
  },
  {
    "id": "bank-u2-q10",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 10,
    "modeTag": "Basic",
    "topic": "Divisibility",
    "topicId": "divisibility",
    "statement": "Find the digit that replaces □ so that 856□3 is divisible by 11.",
    "options": [
      "4",
      "1",
      "2",
      "3"
    ],
    "correctAnswer": "B",
    "explanation": "A number is divisible by 11 if (sum of digits at odd places) − (sum of digits at even places) is 0 or a multiple of 11. With 1, the number is 85613, which is divisible by 11 (85613 ÷ 11 = 7783)."
  },
  {
    "id": "bank-u2-q11",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 11,
    "modeTag": "Scenario",
    "topic": "Divisibility",
    "topicId": "divisibility",
    "statement": "2803 students are made to stand in rows of 6. How many students will be in the last incomplete row?",
    "options": [
      "0",
      "4",
      "2",
      "1"
    ],
    "correctAnswer": "D",
    "explanation": "2803 = 6 × 467 + 1, so the remainder is 1."
  },
  {
    "id": "bank-u2-q12",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 12,
    "modeTag": "Basic",
    "topic": "Divisibility",
    "topicId": "divisibility",
    "statement": "What is the remainder when 4723 is divided by 5?",
    "options": [
      "0",
      "2",
      "1",
      "3"
    ],
    "correctAnswer": "D",
    "explanation": "4723 = 5 × 944 + 3, so the remainder is 3."
  },
  {
    "id": "bank-u2-q13",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 13,
    "modeTag": "Scenario",
    "topic": "Divisibility",
    "topicId": "divisibility",
    "statement": "4363 students are made to stand in rows of 6. How many students will be in the last incomplete row?",
    "options": [
      "2",
      "5",
      "1",
      "4"
    ],
    "correctAnswer": "C",
    "explanation": "4363 = 6 × 727 + 1, so the remainder is 1."
  },
  {
    "id": "bank-u2-q14",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 14,
    "modeTag": "Basic",
    "topic": "Divisibility",
    "topicId": "divisibility",
    "statement": "What is the remainder when 827 is divided by 12?",
    "options": [
      "6",
      "11",
      "8",
      "9"
    ],
    "correctAnswer": "B",
    "explanation": "827 = 12 × 68 + 11, so the remainder is 11."
  },
  {
    "id": "bank-u2-q15",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 15,
    "modeTag": "Scenario",
    "topic": "HCF & LCM",
    "topicId": "hcf",
    "statement": "A tailor cuts two ribbons of length 14 m and 63 m into equal pieces of the greatest possible length. How many pieces does he get altogether?",
    "options": [
      "21",
      "10",
      "1",
      "11"
    ],
    "correctAnswer": "D",
    "explanation": "HCF = 7. Pieces = 14/7 + 63/7 = 2 + 9 = 11."
  },
  {
    "id": "bank-u2-q16",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 16,
    "modeTag": "Basic",
    "topic": "HCF & LCM",
    "topicId": "hcf",
    "statement": "Find the greatest length that can measure 56 m and 48 m exactly.",
    "options": [
      "6 m",
      "10 m",
      "13 m",
      "8 m"
    ],
    "correctAnswer": "D",
    "explanation": "The greatest equal length is the HCF of 56 and 48, which is 8."
  },
  {
    "id": "bank-u2-q17",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 17,
    "modeTag": "Scenario",
    "topic": "HCF & LCM",
    "topicId": "hcf",
    "statement": "A tailor has two ribbons of length 56 m and 21 m. He wants to cut both into equal pieces of the greatest possible length with nothing left over. What is the length of each piece?",
    "options": [
      "10 m",
      "9 m",
      "7 m",
      "14 m"
    ],
    "correctAnswer": "C",
    "explanation": "The greatest equal length is the HCF of 56 and 21, which is 7."
  },
  {
    "id": "bank-u2-q18",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 18,
    "modeTag": "Basic",
    "topic": "HCF & LCM",
    "topicId": "hcf",
    "statement": "Find the greatest length that can measure 20 m and 12 m exactly.",
    "options": [
      "14 m",
      "7 m",
      "6 m",
      "4 m"
    ],
    "correctAnswer": "D",
    "explanation": "The greatest equal length is the HCF of 20 and 12, which is 4."
  },
  {
    "id": "bank-u2-q19",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 19,
    "modeTag": "Scenario",
    "topic": "HCF & LCM",
    "topicId": "hcf",
    "statement": "A tailor has two ribbons of length 56 m and 32 m. He wants to cut both into equal pieces of the greatest possible length with nothing left over. What is the length of each piece?",
    "options": [
      "16 m",
      "8 m",
      "11 m",
      "18 m"
    ],
    "correctAnswer": "B",
    "explanation": "The greatest equal length is the HCF of 56 and 32, which is 8."
  },
  {
    "id": "bank-u2-q20",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 20,
    "modeTag": "Scenario",
    "topic": "HCF & LCM",
    "topicId": "lcm",
    "statement": "3 traffic signals change every 12 s, 20 s, 30 s respectively and change together at 8:00:00 am. After how many seconds will they change together again?",
    "options": [
      "70 s",
      "66 s",
      "61 s",
      "60 s"
    ],
    "correctAnswer": "D",
    "explanation": "The required value is the LCM of 12, 20, 30 = 60."
  },
  {
    "id": "bank-u2-q21",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 21,
    "modeTag": "Basic",
    "topic": "HCF & LCM",
    "topicId": "lcm",
    "statement": "Find the smallest number divisible by each of 18, 9.",
    "options": [
      "23",
      "18",
      "8",
      "28"
    ],
    "correctAnswer": "B",
    "explanation": "The required value is the LCM of 18, 9 = 18."
  },
  {
    "id": "bank-u2-q22",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 22,
    "modeTag": "Scenario",
    "topic": "HCF & LCM",
    "topicId": "lcm",
    "statement": "3 traffic signals change every 9 s, 20 s, 18 s respectively and change together at 8:00:00 am. After how many seconds will they change together again?",
    "options": [
      "180 s",
      "179 s",
      "162 s",
      "185 s"
    ],
    "correctAnswer": "A",
    "explanation": "The required value is the LCM of 9, 20, 18 = 180."
  },
  {
    "id": "bank-u2-q23",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 23,
    "modeTag": "Basic",
    "topic": "HCF & LCM",
    "topicId": "lcm",
    "statement": "Find the smallest number divisible by each of 24, 18, 15.",
    "options": [
      "359",
      "350",
      "360",
      "288"
    ],
    "correctAnswer": "C",
    "explanation": "The required value is the LCM of 24, 18, 15 = 360."
  },
  {
    "id": "bank-u2-q24",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 24,
    "modeTag": "Scenario",
    "topic": "HCF & LCM",
    "topicId": "lcm",
    "statement": "2 traffic signals change every 30 s, 15 s respectively and change together at 8:00:00 am. After how many seconds will they change together again?",
    "options": [
      "29 s",
      "30 s",
      "27 s",
      "35 s"
    ],
    "correctAnswer": "B",
    "explanation": "The required value is the LCM of 30, 15 = 30."
  },
  {
    "id": "bank-u2-q25",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 25,
    "modeTag": "Scenario",
    "topic": "HCF & LCM",
    "topicId": "hcf",
    "statement": "Two machines have service cycles whose HCF is 5 days and LCM is 105 days. If one machine's cycle is 15 days, what is the other machine's cycle?",
    "options": [
      "36",
      "34",
      "35",
      "25"
    ],
    "correctAnswer": "C",
    "explanation": "Product of two numbers = HCF × LCM. Other number = (5 × 105) ÷ 15 = 35."
  },
  {
    "id": "bank-u2-q26",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 26,
    "modeTag": "Basic",
    "topic": "HCF & LCM",
    "topicId": "hcf",
    "statement": "The HCF and LCM of two numbers are 7 and 42. If one number is 21, find the other.",
    "options": [
      "14",
      "15",
      "13",
      "16"
    ],
    "correctAnswer": "A",
    "explanation": "Product of two numbers = HCF × LCM. Other number = (7 × 42) ÷ 21 = 14."
  },
  {
    "id": "bank-u2-q27",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 27,
    "modeTag": "Scenario",
    "topic": "HCF & LCM",
    "topicId": "hcf",
    "statement": "Two machines have service cycles whose HCF is 4 days and LCM is 160 days. If one machine's cycle is 32 days, what is the other machine's cycle?",
    "options": [
      "10",
      "20",
      "18",
      "24"
    ],
    "correctAnswer": "B",
    "explanation": "Product of two numbers = HCF × LCM. Other number = (4 × 160) ÷ 32 = 20."
  },
  {
    "id": "bank-u2-q28",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 28,
    "modeTag": "Basic",
    "topic": "HCF & LCM",
    "topicId": "hcf",
    "statement": "The HCF and LCM of two numbers are 5 and 175. If one number is 25, find the other.",
    "options": [
      "29",
      "34",
      "40",
      "35"
    ],
    "correctAnswer": "D",
    "explanation": "Product of two numbers = HCF × LCM. Other number = (5 × 175) ÷ 25 = 35."
  },
  {
    "id": "bank-u2-q29",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 29,
    "modeTag": "Scenario",
    "topic": "HCF & LCM",
    "topicId": "hcf",
    "statement": "Find the HCF of 126, 84 and 112.",
    "options": [
      "15",
      "12",
      "14",
      "19"
    ],
    "correctAnswer": "C",
    "explanation": "Factorise and take the common factors, or use repeated Euclid: HCF = 14."
  },
  {
    "id": "bank-u2-q30",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 30,
    "modeTag": "Basic",
    "topic": "HCF & LCM",
    "topicId": "lcm",
    "statement": "Find the smallest number which leaves remainder 5 when divided by 8, 15 and 6.",
    "options": [
      "130",
      "101",
      "137",
      "125"
    ],
    "correctAnswer": "D",
    "explanation": "LCM(8, 15, 6) = 120. Required number = LCM + 5 = 125."
  },
  {
    "id": "bank-u2-q31",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 31,
    "modeTag": "Scenario",
    "topic": "HCF & LCM",
    "topicId": "lcm",
    "statement": "A baker packs rolls into bags of 6, 8 or 9. Each time 4 rolls are left over. What is the smallest possible number of rolls (more than 4)?",
    "options": [
      "76",
      "97",
      "90",
      "77"
    ],
    "correctAnswer": "A",
    "explanation": "LCM(6, 8, 9) = 72. Required number = LCM + 4 = 76."
  },
  {
    "id": "bank-u2-q32",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 32,
    "modeTag": "Basic",
    "topic": "HCF & LCM",
    "topicId": "hcf",
    "statement": "Find the HCF of 84, 70 and 42.",
    "options": [
      "19",
      "13",
      "14",
      "24"
    ],
    "correctAnswer": "C",
    "explanation": "Factorise and take the common factors, or use repeated Euclid: HCF = 14."
  },
  {
    "id": "bank-u2-q33",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 33,
    "modeTag": "Scenario",
    "topic": "Numbers",
    "topicId": "numbers-basics",
    "statement": "A game awards 1, 3, 5, 7, … points in successive rounds (odd numbers). What are the total points after 30 rounds?",
    "options": [
      "720",
      "1170",
      "900",
      "990"
    ],
    "correctAnswer": "C",
    "explanation": "Sum of first n odd numbers = n² = 30² = 900."
  },
  {
    "id": "bank-u2-q34",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 34,
    "modeTag": "Basic",
    "topic": "Numbers",
    "topicId": "numbers-basics",
    "statement": "Find the sum of the first 32 natural numbers.",
    "options": [
      "518",
      "476",
      "529",
      "528"
    ],
    "correctAnswer": "D",
    "explanation": "Sum = n(n+1)/2 = 32×33/2 = 528."
  },
  {
    "id": "bank-u2-q35",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 35,
    "modeTag": "Scenario",
    "topic": "Numbers",
    "topicId": "numbers-basics",
    "statement": "A savings jar receives Rs. 2, 4, 6, 8, … on successive days. How much is in the jar after 15 days?",
    "options": [
      "192",
      "240",
      "250",
      "230"
    ],
    "correctAnswer": "B",
    "explanation": "Sum of first n even numbers = n(n+1) = 15×16 = 240."
  },
  {
    "id": "bank-u2-q36",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 36,
    "modeTag": "Basic",
    "topic": "Numbers",
    "topicId": "numbers-basics",
    "statement": "Find the sum of the first 50 odd numbers.",
    "options": [
      "5000",
      "2505",
      "2499",
      "2500"
    ],
    "correctAnswer": "D",
    "explanation": "Sum of first n odd numbers = n² = 50² = 2500."
  },
  {
    "id": "bank-u2-q37",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 37,
    "modeTag": "Scenario",
    "topic": "Numbers",
    "topicId": "numbers-basics",
    "statement": "A lock uses the last digit of 4^75 as its code digit. What is that digit?",
    "options": [
      "1",
      "4",
      "2",
      "5"
    ],
    "correctAnswer": "B",
    "explanation": "Unit digits of powers of 4 repeat every 4 steps: [4, 6, 4, 6]. 75 mod 4 = 3, so the unit digit is 4."
  },
  {
    "id": "bank-u2-q38",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 38,
    "modeTag": "Basic",
    "topic": "Numbers",
    "topicId": "numbers-basics",
    "statement": "What is the unit digit of 2^26?",
    "options": [
      "3",
      "9",
      "1",
      "4"
    ],
    "correctAnswer": "D",
    "explanation": "Unit digits of powers of 2 repeat every 4 steps: [2, 4, 8, 6]. 26 mod 4 = 2, so the unit digit is 4."
  },
  {
    "id": "bank-u2-q39",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 39,
    "modeTag": "Scenario",
    "topic": "Numbers",
    "topicId": "numbers-basics",
    "statement": "A lock uses the last digit of 9^45 as its code digit. What is that digit?",
    "options": [
      "6",
      "2",
      "9",
      "3"
    ],
    "correctAnswer": "C",
    "explanation": "Unit digits of powers of 9 repeat every 4 steps: [9, 1, 9, 1]. 45 mod 4 = 1, so the unit digit is 9."
  },
  {
    "id": "bank-u2-q40",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 40,
    "modeTag": "Basic",
    "topic": "Numbers",
    "topicId": "numbers-basics",
    "statement": "What is the unit digit of 3^84?",
    "options": [
      "0",
      "2",
      "1",
      "7"
    ],
    "correctAnswer": "C",
    "explanation": "Unit digits of powers of 3 repeat every 4 steps: [3, 9, 7, 1]. 84 mod 4 = 0 (use the 4th value), so the unit digit is 1."
  },
  {
    "id": "bank-u2-q41",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 41,
    "modeTag": "Scenario",
    "topic": "Numbers",
    "topicId": "numbers-basics",
    "statement": "A teacher wants to split 441 students into equal groups with no student left out. In how many different group sizes (including 1 and 441) is this possible?",
    "options": [
      "9",
      "11",
      "18",
      "19"
    ],
    "correctAnswer": "A",
    "explanation": "441 = 7^2 × 3^2. Number of factors = (2+1)(2+1) = 9."
  },
  {
    "id": "bank-u2-q42",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 42,
    "modeTag": "Basic",
    "topic": "Numbers",
    "topicId": "numbers-basics",
    "statement": "Find the number of factors of 2025.",
    "options": [
      "30",
      "18",
      "17",
      "15"
    ],
    "correctAnswer": "D",
    "explanation": "2025 = 3^4 × 5^2. Number of factors = (4+1)(2+1) = 15."
  },
  {
    "id": "bank-u2-q43",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 43,
    "modeTag": "Scenario",
    "topic": "Numbers",
    "topicId": "numbers-basics",
    "statement": "A teacher wants to split 40 students into equal groups with no student left out. In how many different group sizes (including 1 and 40) is this possible?",
    "options": [
      "8",
      "6",
      "10",
      "7"
    ],
    "correctAnswer": "A",
    "explanation": "40 = 2^3 × 5^1. Number of factors = (3+1)(1+1) = 8."
  },
  {
    "id": "bank-u2-q44",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 44,
    "modeTag": "Basic",
    "topic": "Numbers",
    "topicId": "numbers-basics",
    "statement": "Find the number of factors of 9261.",
    "options": [
      "16",
      "18",
      "26",
      "15"
    ],
    "correctAnswer": "A",
    "explanation": "9261 = 3^3 × 7^3. Number of factors = (3+1)(3+1) = 16."
  },
  {
    "id": "bank-u2-q45",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 45,
    "modeTag": "Scenario",
    "topic": "Numbers",
    "topicId": "numbers-basics",
    "statement": "Two sensors give readings a and b with a + b = 9 and ab = 6. Find a² + b².",
    "options": [
      "57",
      "59",
      "70",
      "69"
    ],
    "correctAnswer": "D",
    "explanation": "a² + b² = (a+b)² − 2ab = 81 − 12 = 69."
  },
  {
    "id": "bank-u2-q46",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 46,
    "modeTag": "Basic",
    "topic": "Numbers",
    "topicId": "numbers-basics",
    "statement": "If a + b = 5 and ab = 6, find a² + b².",
    "options": [
      "26",
      "16",
      "11",
      "13"
    ],
    "correctAnswer": "D",
    "explanation": "a² + b² = (a+b)² − 2ab = 25 − 12 = 13."
  },
  {
    "id": "bank-u2-q47",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 47,
    "modeTag": "Scenario",
    "topic": "Numbers",
    "topicId": "numbers-basics",
    "statement": "Two sensors give readings a and b with a + b = 12 and ab = 31. Find a² + b².",
    "options": [
      "74",
      "98",
      "90",
      "82"
    ],
    "correctAnswer": "D",
    "explanation": "a² + b² = (a+b)² − 2ab = 144 − 62 = 82."
  },
  {
    "id": "bank-u2-q48",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 48,
    "modeTag": "Basic",
    "topic": "Numbers",
    "topicId": "numbers-basics",
    "statement": "If a + b = 11 and ab = 14, find a² + b².",
    "options": [
      "92",
      "93",
      "84",
      "111"
    ],
    "correctAnswer": "B",
    "explanation": "a² + b² = (a+b)² − 2ab = 121 − 28 = 93."
  },
  {
    "id": "bank-u2-q49",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 49,
    "modeTag": "Scenario",
    "topic": "Decimal Fractions & Power",
    "topicId": "decimal-fractions",
    "statement": "One metre of wire costs Rs. 6.9; what is the cost of 0.05 m? (price × length)",
    "options": [
      "34.5",
      "0.345",
      "0.346",
      "3.45"
    ],
    "correctAnswer": "B",
    "explanation": "Multiply ignoring decimals: 69 × 5 = 345, then place the point (1 + 2 = 3 decimal places): 0.345."
  },
  {
    "id": "bank-u2-q50",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 50,
    "modeTag": "Basic",
    "topic": "Decimal Fractions & Power",
    "topicId": "decimal-fractions",
    "statement": "Evaluate 13.5 ÷ 0.5.",
    "options": [
      "2700",
      "27",
      "26",
      "2.7"
    ],
    "correctAnswer": "B",
    "explanation": "Multiply numerator and denominator by 100 to remove decimals: 13.5 ÷ 0.5 = 1350 ÷ 50 = 27."
  },
  {
    "id": "bank-u2-q51",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 51,
    "modeTag": "Scenario",
    "topic": "Decimal Fractions & Power",
    "topicId": "decimal-fractions",
    "statement": "One metre of wire costs Rs. 6.8; what is the cost of 0.02 m? (price × length)",
    "options": [
      "0.137",
      "1.36",
      "0.0136",
      "0.136"
    ],
    "correctAnswer": "D",
    "explanation": "Multiply ignoring decimals: 68 × 2 = 136, then place the point (1 + 2 = 3 decimal places): 0.136."
  },
  {
    "id": "bank-u2-q52",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 52,
    "modeTag": "Basic",
    "topic": "Decimal Fractions & Power",
    "topicId": "decimal-fractions",
    "statement": "Evaluate 8.8 × 0.08.",
    "options": [
      "0.703",
      "0.704",
      "7.04",
      "0.705"
    ],
    "correctAnswer": "B",
    "explanation": "Multiply ignoring decimals: 88 × 8 = 704, then place the point (1 + 2 = 3 decimal places): 0.704."
  },
  {
    "id": "bank-u2-q53",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 53,
    "modeTag": "Scenario",
    "topic": "Decimal Fractions & Power",
    "topicId": "decimal-fractions",
    "statement": "A tailor uses 9.14 m of cloth for a shirt and 5.2 m for a trouser. How much cloth is needed in all?",
    "options": [
      "14.34",
      "14.35",
      "143.4",
      "1.434"
    ],
    "correctAnswer": "A",
    "explanation": "Align decimal points: 9.14 + 5.2 = 14.34."
  },
  {
    "id": "bank-u2-q54",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 54,
    "modeTag": "Scenario",
    "topic": "Decimal Fractions & Power",
    "topicId": "decimal-fractions",
    "statement": "Express 0.875 as a fraction in its lowest terms.",
    "options": [
      "7/8",
      "9/8",
      "1",
      "7/9"
    ],
    "correctAnswer": "A",
    "explanation": "0.875 = 875/1000, which reduces to 7/8 after dividing by the common factor."
  },
  {
    "id": "bank-u2-q55",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 55,
    "modeTag": "Basic",
    "topic": "Decimal Fractions & Power",
    "topicId": "decimal-fractions",
    "statement": "Express 9/16 as a decimal.",
    "options": [
      "0.5626",
      "0.5624",
      "5.625",
      "0.5625"
    ],
    "correctAnswer": "D",
    "explanation": "9 ÷ 16 = 0.5625."
  },
  {
    "id": "bank-u2-q56",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 56,
    "modeTag": "Scenario",
    "topic": "Decimal Fractions & Power",
    "topicId": "decimal-fractions",
    "statement": "A recipe needs 18/25 kg of flour. Express this weight in decimal kilograms.",
    "options": [
      "0.072",
      "0.73",
      "0.72",
      "0.71"
    ],
    "correctAnswer": "C",
    "explanation": "18 ÷ 25 = 0.72."
  },
  {
    "id": "bank-u2-q57",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 57,
    "modeTag": "Basic",
    "topic": "Decimal Fractions & Power",
    "topicId": "decimal-fractions",
    "statement": "Express 0.225 as a fraction in its lowest terms.",
    "options": [
      "9/41",
      "11/40",
      "1/4",
      "9/40"
    ],
    "correctAnswer": "D",
    "explanation": "0.225 = 225/1000, which reduces to 9/40 after dividing by the common factor."
  },
  {
    "id": "bank-u2-q58",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 58,
    "modeTag": "Scenario",
    "topic": "Decimal Fractions & Power",
    "topicId": "powers-exponents",
    "statement": "If (2^4)^4 = 2^m, what is m?",
    "options": [
      "15",
      "16",
      "14",
      "18"
    ],
    "correctAnswer": "B",
    "explanation": "(a^x)^y = a^(xy), so m = 4 × 4 = 16."
  },
  {
    "id": "bank-u2-q59",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 59,
    "modeTag": "Basic",
    "topic": "Decimal Fractions & Power",
    "topicId": "powers-exponents",
    "statement": "Find the square root of 2.89.",
    "options": [
      "17",
      "1.7",
      "170",
      "1.6"
    ],
    "correctAnswer": "B",
    "explanation": "2.89 = 289/100, so √2.89 = 17/10 = 1.7."
  },
  {
    "id": "bank-u2-q60",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 60,
    "modeTag": "Scenario",
    "topic": "Decimal Fractions & Power",
    "topicId": "powers-exponents",
    "statement": "Evaluate (1/2)^4.",
    "options": [
      "1/2",
      "1/16",
      "4/9",
      "1/8"
    ],
    "correctAnswer": "B",
    "explanation": "Raise numerator and denominator separately: 1^4/2^4 = 1/16."
  },
  {
    "id": "bank-u2-q61",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 61,
    "modeTag": "Basic",
    "topic": "Decimal Fractions & Power",
    "topicId": "powers-exponents",
    "statement": "Evaluate (3/5)^2.",
    "options": [
      "9/25",
      "9/5",
      "6/11",
      "3/25"
    ],
    "correctAnswer": "A",
    "explanation": "Raise numerator and denominator separately: 3^2/5^2 = 9/25."
  },
  {
    "id": "bank-u2-q62",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 62,
    "modeTag": "Scenario",
    "topic": "Decimal Fractions & Power",
    "topicId": "powers-exponents",
    "statement": "Evaluate (1/2)^2.",
    "options": [
      "1/2",
      "2/5",
      "1",
      "1/4"
    ],
    "correctAnswer": "D",
    "explanation": "Raise numerator and denominator separately: 1^2/2^2 = 1/4."
  },
  {
    "id": "bank-u2-q63",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 63,
    "modeTag": "Basic",
    "topic": "Decimal Fractions & Power",
    "topicId": "powers-exponents",
    "statement": "If (2^5)^3 = 2^m, what is m?",
    "options": [
      "25",
      "15",
      "13",
      "14"
    ],
    "correctAnswer": "B",
    "explanation": "(a^x)^y = a^(xy), so m = 5 × 3 = 15."
  },
  {
    "id": "bank-u2-q64",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 64,
    "modeTag": "Scenario",
    "topic": "Decimal Fractions & Power",
    "topicId": "powers-exponents",
    "statement": "If 5^5 × 5^8 ÷ 5^4 = 5^n, find n.",
    "options": [
      "10",
      "19",
      "9",
      "18"
    ],
    "correctAnswer": "C",
    "explanation": "Add exponents when multiplying and subtract when dividing: n = 5 + 8 − 4 = 9."
  },
  {
    "id": "bank-u2-q65",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 65,
    "modeTag": "Scenario",
    "topic": "Profit & Loss",
    "topicId": "profit-and-loss",
    "statement": "A shopkeeper buys a school bag for Rs. 1660 and sells it at a profit of 25%. What is the selling price?",
    "options": [
      "Rs. 2075",
      "Rs. 2282",
      "Rs. 2076",
      "Rs. 2696"
    ],
    "correctAnswer": "A",
    "explanation": "SP = CP × (100 + 25)/100 = 1660 × 125/100 = Rs. 2075."
  },
  {
    "id": "bank-u2-q66",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 66,
    "modeTag": "Basic",
    "topic": "Profit & Loss",
    "topicId": "profit-and-loss",
    "statement": "The cost price of an article is Rs. 720. Find its selling price if the loss is 5%.",
    "options": [
      "Rs. 888",
      "Rs. 548",
      "Rs. 684",
      "Rs. 820"
    ],
    "correctAnswer": "C",
    "explanation": "SP = CP × (100 − 5)/100 = 720 × 95/100 = Rs. 684."
  },
  {
    "id": "bank-u2-q67",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 67,
    "modeTag": "Scenario",
    "topic": "Profit & Loss",
    "topicId": "profit-and-loss",
    "statement": "A shopkeeper buys a calculator for Rs. 680 and sells it at a loss of 40%. What is the selling price?",
    "options": [
      "Rs. 328",
      "Rs. 528",
      "Rs. 488",
      "Rs. 408"
    ],
    "correctAnswer": "D",
    "explanation": "SP = CP × (100 − 40)/100 = 680 × 60/100 = Rs. 408."
  },
  {
    "id": "bank-u2-q68",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 68,
    "modeTag": "Scenario",
    "topic": "Profit & Loss",
    "topicId": "profit-and-loss",
    "statement": "A shopkeeper sold a table fan for Rs. 2075, making a profit of 25%. At what price did he buy it?",
    "options": [
      "Rs. 2158",
      "Rs. 1659",
      "Rs. 1992",
      "Rs. 1660"
    ],
    "correctAnswer": "D",
    "explanation": "CP = SP × 100/(100 + 25) = 2075 × 100/125 = Rs. 1660."
  },
  {
    "id": "bank-u2-q69",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 69,
    "modeTag": "Basic",
    "topic": "Profit & Loss",
    "topicId": "profit-and-loss",
    "statement": "By selling an article for Rs. 2160, a man gains 20%. Find the cost price.",
    "options": [
      "Rs. 1801",
      "Rs. 1799",
      "Rs. 1440",
      "Rs. 1800"
    ],
    "correctAnswer": "D",
    "explanation": "CP = SP × 100/(100 + 20) = 2160 × 100/120 = Rs. 1800."
  },
  {
    "id": "bank-u2-q70",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 70,
    "modeTag": "Scenario",
    "topic": "Profit & Loss",
    "topicId": "profit-and-loss",
    "statement": "A shopkeeper sold a wrist watch for Rs. 825, making a loss of 25%. At what price did he buy it?",
    "options": [
      "Rs. 1430",
      "Rs. 1090",
      "Rs. 1105",
      "Rs. 1100"
    ],
    "correctAnswer": "D",
    "explanation": "CP = SP × 100/(100 − 25) = 825 × 100/75 = Rs. 1100."
  },
  {
    "id": "bank-u2-q71",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 71,
    "modeTag": "Scenario",
    "topic": "Profit & Loss",
    "topicId": "profit-and-loss",
    "statement": "A trader buys goods for Rs. 540 and sells them for Rs. 675. Find his profit percentage.",
    "options": [
      "25%",
      "23%",
      "24%",
      "29%"
    ],
    "correctAnswer": "A",
    "explanation": "Profit = Rs. 135. Percentage = 135/540 × 100 = 25%."
  },
  {
    "id": "bank-u2-q72",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 72,
    "modeTag": "Basic",
    "topic": "Profit & Loss",
    "topicId": "profit-and-loss",
    "statement": "CP = Rs. 280, SP = Rs. 210. Find the loss %.",
    "options": [
      "35%",
      "15%",
      "21%",
      "25%"
    ],
    "correctAnswer": "D",
    "explanation": "Loss = Rs. 70. Percentage = 70/280 × 100 = 25%."
  },
  {
    "id": "bank-u2-q73",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 73,
    "modeTag": "Scenario",
    "topic": "Profit & Loss",
    "topicId": "profit-and-loss",
    "statement": "A wrist watch is marked at Rs. 960. During a sale, a discount of 10% is offered. What will you pay?",
    "options": [
      "Rs. 864",
      "Rs. 778",
      "Rs. 865",
      "Rs. 950"
    ],
    "correctAnswer": "A",
    "explanation": "SP = MP × (100 − 10)/100 = 960 × 90/100 = Rs. 864."
  },
  {
    "id": "bank-u2-q74",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 74,
    "modeTag": "Basic",
    "topic": "Profit & Loss",
    "topicId": "profit-and-loss",
    "statement": "An article marked at Rs. 1120 is sold for Rs. 896. Find the discount %.",
    "options": [
      "10%",
      "16%",
      "20%",
      "30%"
    ],
    "correctAnswer": "C",
    "explanation": "Discount = 1120 − 896 = Rs. 224; discount % = 224/1120 × 100 = 20%."
  },
  {
    "id": "bank-u2-q75",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 75,
    "modeTag": "Scenario",
    "topic": "Profit & Loss",
    "topicId": "profit-and-loss",
    "statement": "A calculator is marked at Rs. 1040. During a sale, a discount of 10% is offered. What will you pay?",
    "options": [
      "Rs. 936",
      "Rs. 1872",
      "Rs. 937",
      "Rs. 1215"
    ],
    "correctAnswer": "A",
    "explanation": "SP = MP × (100 − 10)/100 = 1040 × 90/100 = Rs. 936."
  },
  {
    "id": "bank-u2-q76",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 76,
    "modeTag": "Basic",
    "topic": "Profit & Loss",
    "topicId": "profit-and-loss",
    "statement": "An article marked at Rs. 700 is sold for Rs. 525. Find the discount %.",
    "options": [
      "26%",
      "27%",
      "25%",
      "21%"
    ],
    "correctAnswer": "C",
    "explanation": "Discount = 700 − 525 = Rs. 175; discount % = 175/700 × 100 = 25%."
  },
  {
    "id": "bank-u2-q77",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 77,
    "modeTag": "Scenario",
    "topic": "Profit & Loss",
    "topicId": "profit-and-loss",
    "statement": "A store gives two successive discounts of 25% and 40% on a product. What single discount is equivalent?",
    "options": [
      "15%",
      "55%",
      "60%",
      "65%"
    ],
    "correctAnswer": "B",
    "explanation": "Equivalent = a + b − ab/100 = 25 + 40 − 1000/100 = 55%."
  },
  {
    "id": "bank-u2-q78",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 78,
    "modeTag": "Basic",
    "topic": "Profit & Loss",
    "topicId": "profit-and-loss",
    "statement": "Find the single price after successive discounts of 50% and 30% on Rs. 6000.",
    "options": [
      "Rs. 2099",
      "Rs. 2100",
      "Rs. 2730",
      "Rs. 2520"
    ],
    "correctAnswer": "B",
    "explanation": "After 50%: 6000 × 50/100 = 3000. After 30%: × 70/100 = Rs. 2100."
  },
  {
    "id": "bank-u2-q79",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 79,
    "modeTag": "Scenario",
    "topic": "Profit & Loss",
    "topicId": "profit-and-loss",
    "statement": "A dealer sells two scooters at the same price; he gains 15% on one and loses 15% on the other. What is his overall result?",
    "options": [
      "4.5% loss",
      "15% loss",
      "1.12% loss",
      "2.25% loss"
    ],
    "correctAnswer": "D",
    "explanation": "When two articles have the same SP with equal profit and loss %, there is always a loss of (p²/100)% = 15²/100 = 2.25%."
  },
  {
    "id": "bank-u2-q80",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 80,
    "modeTag": "Scenario",
    "topic": "Profit & Loss",
    "topicId": "profit-and-loss",
    "statement": "A trader marks his goods 30% above cost price and then allows a discount of 20%. What is his profit percentage?",
    "options": [
      "9%",
      "10%",
      "6%",
      "4%"
    ],
    "correctAnswer": "D",
    "explanation": "Take CP = 100. MP = 130. SP = 130 × 80/100 = 104. Profit = 4%."
  },
  {
    "id": "bank-u2-q81",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 81,
    "modeTag": "Scenario",
    "topic": "Simple Interest",
    "topicId": "simple-interest",
    "statement": "Ravi deposits Rs. 4500 in a bank offering 6% simple interest per annum. How much interest does he earn in 2 years?",
    "options": [
      "Rs. 702",
      "Rs. 432",
      "Rs. 540",
      "Rs. 550"
    ],
    "correctAnswer": "C",
    "explanation": "SI = PRT/100 = 4500 × 6 × 2/100 = Rs. 540."
  },
  {
    "id": "bank-u2-q82",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 82,
    "modeTag": "Basic",
    "topic": "Simple Interest",
    "topicId": "simple-interest",
    "statement": "Rs. 26000 yields Rs. 6500 simple interest at 5% p.a. Find the time.",
    "options": [
      "6 years",
      "15 years",
      "8 years",
      "5 years"
    ],
    "correctAnswer": "D",
    "explanation": "T = SI × 100/(P × R) = 6500 × 100/(26000 × 5) = 5 years."
  },
  {
    "id": "bank-u2-q83",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 83,
    "modeTag": "Scenario",
    "topic": "Simple Interest",
    "topicId": "simple-interest",
    "statement": "A student earned Rs. 3500 as simple interest in 5 years at 10% per annum. How much did she invest?",
    "options": [
      "Rs. 7000",
      "Rs. 6990",
      "Rs. 7010",
      "Rs. 8400"
    ],
    "correctAnswer": "A",
    "explanation": "P = SI × 100/(R × T) = 3500 × 100/(10 × 5) = Rs. 7000."
  },
  {
    "id": "bank-u2-q84",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 84,
    "modeTag": "Basic",
    "topic": "Simple Interest",
    "topicId": "simple-interest",
    "statement": "At what rate % p.a. will Rs. 11500 earn Rs. 2760 simple interest in 4 years?",
    "options": [
      "5%",
      "6%",
      "4%",
      "9%"
    ],
    "correctAnswer": "B",
    "explanation": "R = SI × 100/(P × T) = 2760 × 100/(11500 × 4) = 6%."
  },
  {
    "id": "bank-u2-q85",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 85,
    "modeTag": "Scenario",
    "topic": "Simple Interest",
    "topicId": "simple-interest",
    "statement": "In how many years will Rs. 26500 earn Rs. 7950 as simple interest at 10% per annum?",
    "options": [
      "5 years",
      "13 years",
      "6 years",
      "3 years"
    ],
    "correctAnswer": "D",
    "explanation": "T = SI × 100/(P × R) = 7950 × 100/(26500 × 10) = 3 years."
  },
  {
    "id": "bank-u2-q86",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 86,
    "modeTag": "Basic",
    "topic": "Simple Interest",
    "topicId": "simple-interest",
    "statement": "Rs. 16000 yields Rs. 9600 simple interest at 12% p.a. Find the time.",
    "options": [
      "5 years",
      "8 years",
      "6 years",
      "7 years"
    ],
    "correctAnswer": "A",
    "explanation": "T = SI × 100/(P × R) = 9600 × 100/(16000 × 12) = 5 years."
  },
  {
    "id": "bank-u2-q87",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 87,
    "modeTag": "Scenario",
    "topic": "Simple Interest",
    "topicId": "simple-interest",
    "statement": "In how many years will Rs. 13500 earn Rs. 5400 as simple interest at 8% per annum?",
    "options": [
      "4 years",
      "8 years",
      "3 years",
      "5 years"
    ],
    "correctAnswer": "D",
    "explanation": "T = SI × 100/(P × R) = 5400 × 100/(13500 × 8) = 5 years."
  },
  {
    "id": "bank-u2-q88",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 88,
    "modeTag": "Basic",
    "topic": "Simple Interest",
    "topicId": "simple-interest",
    "statement": "Find the simple interest on Rs. 5000 at 6% per annum for 3 years.",
    "options": [
      "Rs. 901",
      "Rs. 899",
      "Rs. 900",
      "Rs. 1080"
    ],
    "correctAnswer": "C",
    "explanation": "SI = PRT/100 = 5000 × 6 × 3/100 = Rs. 900."
  },
  {
    "id": "bank-u2-q89",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 89,
    "modeTag": "Scenario",
    "topic": "Compound Interest",
    "topicId": "compound-interest",
    "statement": "A sum of money doubles itself in 5 years at simple interest. What is the rate of interest per annum?",
    "options": [
      "24%",
      "10%",
      "20%",
      "16%"
    ],
    "correctAnswer": "C",
    "explanation": "Interest = principal, so R = 100/T = 100/5 = 20%."
  },
  {
    "id": "bank-u2-q90",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 90,
    "modeTag": "Basic",
    "topic": "Compound Interest",
    "topicId": "compound-interest",
    "statement": "Find the difference between compound interest and simple interest on Rs. 40000 for 2 years at 5% p.a.",
    "options": [
      "Rs. 110",
      "Rs. 130",
      "Rs. 90",
      "Rs. 100"
    ],
    "correctAnswer": "D",
    "explanation": "For 2 years, CI − SI = P(r/100)² = 40000 × (5/100)² = Rs. 100."
  },
  {
    "id": "bank-u2-q91",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 91,
    "modeTag": "Scenario",
    "topic": "Compound Interest",
    "topicId": "compound-interest",
    "statement": "A company deposits Rs. 40000 at 5% p.a. compounded annually. How much compound interest does it earn in 3 years?",
    "options": [
      "Rs. 6805",
      "Rs. 6305",
      "Rs. 6000",
      "Rs. 5805"
    ],
    "correctAnswer": "B",
    "explanation": "A = 40000 × (1 + 5/100)^3 = 40000 × 1.157625 = 46305. CI = A − P = 46305 − 40000 = Rs. 6305."
  },
  {
    "id": "bank-u2-q92",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 92,
    "modeTag": "Basic",
    "topic": "Compound Interest",
    "topicId": "compound-interest",
    "statement": "Find the amount on Rs. 40000 at 20% p.a. compound interest (compounded annually) for 3 years.",
    "options": [
      "Rs. 71120",
      "Rs. 69120",
      "Rs. 68120",
      "Rs. 70120"
    ],
    "correctAnswer": "B",
    "explanation": "A = P(1 + r/100)^n = 40000 × (1 + 20/100)^3 = 40000 × 1.728 = Rs. 69120."
  },
  {
    "id": "bank-u2-q93",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 93,
    "modeTag": "Scenario",
    "topic": "Compound Interest",
    "topicId": "compound-interest",
    "statement": "A company deposits Rs. 40000 at 5% p.a. compounded annually. How much compound interest does it earn in 2 years?",
    "options": [
      "Rs. 4600",
      "Rs. 4000",
      "Rs. 3600",
      "Rs. 4100"
    ],
    "correctAnswer": "D",
    "explanation": "A = 40000 × (1 + 5/100)^2 = 40000 × 1.1025 = 44100. CI = A − P = 44100 − 40000 = Rs. 4100."
  },
  {
    "id": "bank-u2-q94",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 94,
    "modeTag": "Basic",
    "topic": "Compound Interest",
    "topicId": "compound-interest",
    "statement": "Find the difference between compound interest and simple interest on Rs. 10000 for 2 years at 20% p.a.",
    "options": [
      "Rs. 480",
      "Rs. 520",
      "Rs. 400",
      "Rs. 440"
    ],
    "correctAnswer": "C",
    "explanation": "For 2 years, CI − SI = P(r/100)² = 10000 × (20/100)² = Rs. 400."
  },
  {
    "id": "bank-u2-q95",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 95,
    "modeTag": "Scenario",
    "topic": "Compound Interest",
    "topicId": "compound-interest",
    "statement": "A sum of money doubles itself in 10 years at simple interest. What is the rate of interest per annum?",
    "options": [
      "11%",
      "20%",
      "10%",
      "0%"
    ],
    "correctAnswer": "C",
    "explanation": "Interest = principal, so R = 100/T = 100/10 = 10%."
  },
  {
    "id": "bank-u2-q96",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 96,
    "modeTag": "Basic",
    "topic": "Compound Interest",
    "topicId": "compound-interest",
    "statement": "Find the amount on Rs. 8000 at 5% p.a. compound interest (compounded annually) for 3 years.",
    "options": [
      "Rs. 11261",
      "Rs. 8261",
      "Rs. 10261",
      "Rs. 9261"
    ],
    "correctAnswer": "D",
    "explanation": "A = P(1 + r/100)^n = 8000 × (1 + 5/100)^3 = 8000 × 1.157625 = Rs. 9261."
  },
  {
    "id": "bank-u2-q97",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 97,
    "modeTag": "Scenario",
    "topic": "Compound Interest",
    "topicId": "compound-interest",
    "statement": "A company deposits Rs. 40000 at 10% p.a. compounded annually. How much compound interest does it earn in 2 years?",
    "options": [
      "Rs. 8400",
      "Rs. 7900",
      "Rs. 8900",
      "Rs. 8000"
    ],
    "correctAnswer": "A",
    "explanation": "A = 40000 × (1 + 10/100)^2 = 40000 × 1.21 = 48400. CI = A − P = 48400 − 40000 = Rs. 8400."
  },
  {
    "id": "bank-u2-q98",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 98,
    "modeTag": "Basic",
    "topic": "Compound Interest",
    "topicId": "compound-interest",
    "statement": "Find the compound interest on Rs. 40000 for 3 years at 10% p.a.",
    "options": [
      "Rs. 12740",
      "Rs. 12000",
      "Rs. 13740",
      "Rs. 13240"
    ],
    "correctAnswer": "D",
    "explanation": "A = 40000 × (1 + 10/100)^3 = 40000 × 1.331 = 53240. CI = A − P = 53240 − 40000 = Rs. 13240."
  },
  {
    "id": "bank-u2-q99",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 99,
    "modeTag": "Scenario",
    "topic": "Compound Interest",
    "topicId": "compound-interest",
    "statement": "Meena invests Rs. 25000 at 10% per annum compounded annually. What will it grow to after 3 years?",
    "options": [
      "Rs. 35275",
      "Rs. 33275",
      "Rs. 32275",
      "Rs. 34275"
    ],
    "correctAnswer": "B",
    "explanation": "A = P(1 + r/100)^n = 25000 × (1 + 10/100)^3 = 25000 × 1.331 = Rs. 33275."
  },
  {
    "id": "bank-u2-q100",
    "unitId": "unit-2",
    "unitNumber": 2,
    "questionNumber": 100,
    "modeTag": "Basic",
    "topic": "Compound Interest",
    "topicId": "compound-interest",
    "statement": "Find the compound interest on Rs. 20000 for 3 years at 5% p.a.",
    "options": [
      "Rs. 3652.50",
      "Rs. 3152.50",
      "Rs. 3000",
      "Rs. 2652.50"
    ],
    "correctAnswer": "B",
    "explanation": "A = 20000 × (1 + 5/100)^3 = 20000 × 1.157625 = 23152.50. CI = A − P = 23152.50 − 20000 = Rs. 3152.50."
  },
  {
    "id": "bank-u3-q1",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 1,
    "modeTag": "Scenario",
    "topic": "Logarithms",
    "topicId": "logarithms",
    "statement": "A computer scientist wants to know how many times a number must be multiplied by 5 to reach 625. Find log base 5 of 625.",
    "options": [
      "14",
      "9",
      "4",
      "5"
    ],
    "correctAnswer": "C",
    "explanation": "5^4 = 625, so log_5(625) = 4."
  },
  {
    "id": "bank-u3-q2",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 2,
    "modeTag": "Basic",
    "topic": "Logarithms",
    "topicId": "logarithms",
    "statement": "Find the value of log_2(4).",
    "options": [
      "2",
      "7",
      "3",
      "1"
    ],
    "correctAnswer": "A",
    "explanation": "2^2 = 4, so log_2(4) = 2."
  },
  {
    "id": "bank-u3-q3",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 3,
    "modeTag": "Scenario",
    "topic": "Logarithms",
    "topicId": "logarithms",
    "statement": "A computer scientist wants to know how many times a number must be multiplied by 10 to reach 1000. Find log base 10 of 1000.",
    "options": [
      "5",
      "3",
      "6",
      "2"
    ],
    "correctAnswer": "B",
    "explanation": "10^3 = 1000, so log_10(1000) = 3."
  },
  {
    "id": "bank-u3-q4",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 4,
    "modeTag": "Scenario",
    "topic": "Logarithms",
    "topicId": "logarithms",
    "statement": "Evaluate log₁₀(125) + log₁₀(8).",
    "options": [
      "8",
      "5",
      "3",
      "4"
    ],
    "correctAnswer": "C",
    "explanation": "log a + log b = log(ab) = log₁₀(1000) = 3."
  },
  {
    "id": "bank-u3-q5",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 5,
    "modeTag": "Basic",
    "topic": "Logarithms",
    "topicId": "logarithms",
    "statement": "Evaluate 2 log_3(27) − log_3(3).",
    "options": [
      "8",
      "4",
      "7",
      "5"
    ],
    "correctAnswer": "D",
    "explanation": "2 × 3 − 1 = 5."
  },
  {
    "id": "bank-u3-q6",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 6,
    "modeTag": "Scenario",
    "topic": "Logarithms",
    "topicId": "logarithms",
    "statement": "Evaluate log_2(64) − log_2(8).",
    "options": [
      "8",
      "1",
      "4",
      "3"
    ],
    "correctAnswer": "D",
    "explanation": "= 6 − 3 = 3 (or log of the quotient: log_2(8) = 3)."
  },
  {
    "id": "bank-u3-q7",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 7,
    "modeTag": "Scenario",
    "topic": "Logarithms",
    "topicId": "logarithms",
    "statement": "A student is given log 2 = 0.3010 and log 3 = 0.4771 (base 10). Find log 216.",
    "options": [
      "2.3343",
      "3.0100",
      "2.6353",
      "2.8114"
    ],
    "correctAnswer": "A",
    "explanation": "216 = 2^3 × 3^3. log 216 = 3(0.3010) + 3(0.4771) = 2.3343."
  },
  {
    "id": "bank-u3-q8",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 8,
    "modeTag": "Basic",
    "topic": "Logarithms",
    "topicId": "logarithms",
    "statement": "Given log 2 = 0.3010 and log 3 = 0.4771, find log 432.",
    "options": [
      "2.9363",
      "2.8114",
      "3.1124",
      "2.6353"
    ],
    "correctAnswer": "D",
    "explanation": "432 = 2^4 × 3^3. log 432 = 4(0.3010) + 3(0.4771) = 2.6353."
  },
  {
    "id": "bank-u3-q9",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 9,
    "modeTag": "Scenario",
    "topic": "Logarithms",
    "topicId": "logarithms",
    "statement": "A student is given log 2 = 0.3010 and log 3 = 0.4771 (base 10). Find log 144.",
    "options": [
      "2.4592",
      "2.1582",
      "2.5104",
      "2.6353"
    ],
    "correctAnswer": "B",
    "explanation": "144 = 2^4 × 3^2. log 144 = 4(0.3010) + 2(0.4771) = 2.1582."
  },
  {
    "id": "bank-u3-q10",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 10,
    "modeTag": "Scenario",
    "topic": "Logarithms",
    "topicId": "logarithms",
    "statement": "The magnitude of a signal in a certain scale is given by log₁₀(P) = 5. What is P?",
    "options": [
      "99999",
      "100000",
      "80000",
      "120000"
    ],
    "correctAnswer": "B",
    "explanation": "x = 10^5 = 100000."
  },
  {
    "id": "bank-u3-q11",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 11,
    "modeTag": "Basic",
    "topic": "Logarithms",
    "topicId": "logarithms",
    "statement": "If log_2(x) = 5, find x.",
    "options": [
      "64",
      "32",
      "38",
      "35"
    ],
    "correctAnswer": "B",
    "explanation": "log_2(x) = 5 ⇒ x = 2^5 = 32."
  },
  {
    "id": "bank-u3-q12",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 12,
    "modeTag": "Scenario",
    "topic": "Logarithms",
    "topicId": "logarithms",
    "statement": "If log_x(9) = 2, find x.",
    "options": [
      "1",
      "6",
      "3",
      "4"
    ],
    "correctAnswer": "C",
    "explanation": "log_x(9) = 2 means x^2 = 9, so x = 3."
  },
  {
    "id": "bank-u3-q13",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 13,
    "modeTag": "Scenario",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "4 friends line up for a photograph. In how many different orders can they stand in a row?",
    "options": [
      "30",
      "24",
      "28",
      "29"
    ],
    "correctAnswer": "B",
    "explanation": "4! = 24."
  },
  {
    "id": "bank-u3-q14",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 14,
    "modeTag": "Basic",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "In how many ways can 5 persons stand in a row if two particular persons are always together?",
    "options": [
      "56",
      "48",
      "40",
      "47"
    ],
    "correctAnswer": "B",
    "explanation": "Treat the pair as one unit: (5−1)! = 24 arrangements, times 2! for the pair = 48."
  },
  {
    "id": "bank-u3-q15",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 15,
    "modeTag": "Scenario",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "5 friends line up for a photograph. In how many different orders can they stand in a row?",
    "options": [
      "156",
      "120",
      "132",
      "240"
    ],
    "correctAnswer": "B",
    "explanation": "5! = 120."
  },
  {
    "id": "bank-u3-q16",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 16,
    "modeTag": "Scenario",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "11 athletes take part in a race. In how many ways can the four distinct prizes be awarded?",
    "options": [
      "15840",
      "7910",
      "7921",
      "7920"
    ],
    "correctAnswer": "D",
    "explanation": "11P4 = 11!/(11−4)! = 11 × 10 × 9 × 8 = 7920."
  },
  {
    "id": "bank-u3-q17",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 17,
    "modeTag": "Basic",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "Find the value of 9P2.",
    "options": [
      "73",
      "72",
      "71",
      "93"
    ],
    "correctAnswer": "B",
    "explanation": "9P2 = 9!/(9−2)! = 9 × 8 = 72."
  },
  {
    "id": "bank-u3-q18",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 18,
    "modeTag": "Scenario",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "10 athletes take part in a race. In how many ways can the four distinct prizes be awarded?",
    "options": [
      "5030",
      "4536",
      "5040",
      "5039"
    ],
    "correctAnswer": "C",
    "explanation": "10P4 = 10!/(10−4)! = 10 × 9 × 8 × 7 = 5040."
  },
  {
    "id": "bank-u3-q19",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 19,
    "modeTag": "Scenario",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "A class has 6 students. In how many ways can a team of 2 students be chosen for a quiz?",
    "options": [
      "20",
      "15",
      "13",
      "30"
    ],
    "correctAnswer": "B",
    "explanation": "6C2 = 6!/(2!(6−2)!) = 15."
  },
  {
    "id": "bank-u3-q20",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 20,
    "modeTag": "Basic",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "Find the value of 7C4.",
    "options": [
      "45",
      "35",
      "25",
      "36"
    ],
    "correctAnswer": "B",
    "explanation": "7C4 = 7!/(4!(7−4)!) = 35."
  },
  {
    "id": "bank-u3-q21",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 21,
    "modeTag": "Scenario",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "How many diagonals does a polygon with 14 sides have?",
    "options": [
      "67",
      "63",
      "77",
      "84"
    ],
    "correctAnswer": "C",
    "explanation": "Diagonals = nC2 − n = n(n−3)/2 = 14×11/2 = 77."
  },
  {
    "id": "bank-u3-q22",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 22,
    "modeTag": "Basic",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "In how many ways can 2 men and 2 women be selected from 5 men and 7 women?",
    "options": [
      "189",
      "220",
      "211",
      "210"
    ],
    "correctAnswer": "D",
    "explanation": "5C2 × 7C2 = 10 × 21 = 210."
  },
  {
    "id": "bank-u3-q23",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 23,
    "modeTag": "Scenario",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "A password generator rearranges the letters of the word COOKIE. How many distinct arrangements are possible?",
    "options": [
      "359",
      "360",
      "720",
      "365"
    ],
    "correctAnswer": "B",
    "explanation": "6! divided by the factorials of repeated letters (O appears 2 times) = 360."
  },
  {
    "id": "bank-u3-q24",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 24,
    "modeTag": "Basic",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "In how many ways can the letters of the word LEVEL be arranged?",
    "options": [
      "39",
      "30",
      "29",
      "35"
    ],
    "correctAnswer": "B",
    "explanation": "5! divided by the factorials of repeated letters (L appears 2 times; E appears 2 times) = 30."
  },
  {
    "id": "bank-u3-q25",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 25,
    "modeTag": "Scenario",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "A password generator rearranges the letters of the word LEVEL. How many distinct arrangements are possible?",
    "options": [
      "30",
      "27",
      "40",
      "24"
    ],
    "correctAnswer": "A",
    "explanation": "5! divided by the factorials of repeated letters (L appears 2 times; E appears 2 times) = 30."
  },
  {
    "id": "bank-u3-q26",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 26,
    "modeTag": "Basic",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "In how many ways can the letters of the word SUCCESS be arranged?",
    "options": [
      "378",
      "420",
      "840",
      "336"
    ],
    "correctAnswer": "B",
    "explanation": "7! divided by the factorials of repeated letters (S appears 3 times; C appears 2 times) = 420."
  },
  {
    "id": "bank-u3-q27",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 27,
    "modeTag": "Scenario",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "8 guests are to be seated around a circular dining table. In how many ways can they be seated?",
    "options": [
      "4536",
      "5040",
      "5041",
      "5030"
    ],
    "correctAnswer": "B",
    "explanation": "Circular arrangements = (n−1)! = 7! = 5040."
  },
  {
    "id": "bank-u3-q28",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 28,
    "modeTag": "Basic",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "In how many ways can 9 persons sit around a round table if two particular persons are always together?",
    "options": [
      "12096",
      "10080",
      "20160",
      "8064"
    ],
    "correctAnswer": "B",
    "explanation": "Treat the pair as one: (8−1)! = 5040 circular ways, times 2! = 10080."
  },
  {
    "id": "bank-u3-q29",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 29,
    "modeTag": "Scenario",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "5 guests are to be seated around a circular dining table. In how many ways can they be seated?",
    "options": [
      "30",
      "24",
      "29",
      "20"
    ],
    "correctAnswer": "B",
    "explanation": "Circular arrangements = (n−1)! = 4! = 24."
  },
  {
    "id": "bank-u3-q30",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 30,
    "modeTag": "Scenario",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "A 3-digit PIN uses digits from 1, 2, 3, 4, 5, and digits may repeat. How many PINs are possible?",
    "options": [
      "113",
      "135",
      "137",
      "125"
    ],
    "correctAnswer": "D",
    "explanation": "Each of the 3 places has 5 choices: 5³ = 125."
  },
  {
    "id": "bank-u3-q31",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 31,
    "modeTag": "Basic",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "How many even 3-digit numbers can be formed from 1, 2, 3, 4, 5, 6 without repetition?",
    "options": [
      "60",
      "59",
      "54",
      "78"
    ],
    "correctAnswer": "A",
    "explanation": "Last digit must be even: 3 choices. The other two places: 5P2 = 20. Total = 3 × 20 = 60."
  },
  {
    "id": "bank-u3-q32",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 32,
    "modeTag": "Scenario",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "A 3-digit code is formed from the digits 1, 2, 3, 4, 5 without repetition and must be even. How many such codes exist?",
    "options": [
      "14",
      "30",
      "24",
      "34"
    ],
    "correctAnswer": "C",
    "explanation": "Last digit must be even: 2 choices. The other two places: 4P2 = 12. Total = 2 × 12 = 24."
  },
  {
    "id": "bank-u3-q33",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 33,
    "modeTag": "Scenario",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "The letters of the word PLANET are shuffled to make codes. How many codes keep all the vowels together?",
    "options": [
      "192",
      "241",
      "264",
      "240"
    ],
    "correctAnswer": "D",
    "explanation": "Treat the 2 vowels as one block: (6−2+1)! = 120 ways, and the vowels can be arranged in 2! = 2 ways. Total = 240."
  },
  {
    "id": "bank-u3-q34",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 34,
    "modeTag": "Basic",
    "topic": "Permutation & Combination",
    "topicId": "permutations-and-combinations",
    "statement": "In how many ways can the letters of the word BRIDGE be arranged so that the vowels always come together?",
    "options": [
      "192",
      "240",
      "288",
      "230"
    ],
    "correctAnswer": "B",
    "explanation": "Treat the 2 vowels as one block: (6−2+1)! = 120 ways, and the vowels can be arranged in 2! = 2 ways. Total = 240."
  },
  {
    "id": "bank-u3-q35",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 35,
    "modeTag": "Scenario",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "In a board game, a player rolls two fair dice. What is the probability that the product of the numbers is even?",
    "options": [
      "1/2",
      "1/4",
      "3/4",
      "1/3"
    ],
    "correctAnswer": "C",
    "explanation": "Total outcomes = 36. Favourable outcomes = 27. Probability = 27/36 = 3/4."
  },
  {
    "id": "bank-u3-q36",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 36,
    "modeTag": "Basic",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "Two fair dice are thrown together. Find the probability that the sum is a prime number.",
    "options": [
      "5/24",
      "5/12",
      "1/3",
      "1/2"
    ],
    "correctAnswer": "B",
    "explanation": "Total outcomes = 36. Favourable outcomes = 15. Probability = 15/36 = 5/12."
  },
  {
    "id": "bank-u3-q37",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 37,
    "modeTag": "Scenario",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "In a board game, a player rolls two fair dice. What is the probability that the sum of the numbers is 5?",
    "options": [
      "1/18",
      "2/9",
      "1/19",
      "1/9"
    ],
    "correctAnswer": "D",
    "explanation": "Total outcomes = 36. Favourable outcomes = 4. Probability = 4/36 = 1/9."
  },
  {
    "id": "bank-u3-q38",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 38,
    "modeTag": "Basic",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "Two fair dice are thrown together. Find the probability that the product of the numbers is even.",
    "options": [
      "3/8",
      "1",
      "3/4",
      "1/3"
    ],
    "correctAnswer": "C",
    "explanation": "Total outcomes = 36. Favourable outcomes = 27. Probability = 27/36 = 3/4."
  },
  {
    "id": "bank-u3-q39",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 39,
    "modeTag": "Scenario",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "In a board game, a player rolls two fair dice. What is the probability that at least one die shows 6?",
    "options": [
      "11/36",
      "13/36",
      "1/3",
      "5/18"
    ],
    "correctAnswer": "A",
    "explanation": "Total outcomes = 36. Favourable outcomes = 11. Probability = 11/36."
  },
  {
    "id": "bank-u3-q40",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 40,
    "modeTag": "Scenario",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "A game involves tossing 4 fair coins at once. What is the probability that at least one head appears?",
    "options": [
      "15/16",
      "15/32",
      "7/8",
      "1"
    ],
    "correctAnswer": "A",
    "explanation": "Total outcomes = 2^4 = 16. Favourable = 15. Probability = 15/16."
  },
  {
    "id": "bank-u3-q41",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 41,
    "modeTag": "Basic",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "3 fair coins are tossed. Find the probability that all coins show the same face.",
    "options": [
      "1/9",
      "1/4",
      "1/2",
      "3/4"
    ],
    "correctAnswer": "B",
    "explanation": "Total outcomes = 2^3 = 8. Favourable = 2. Probability = 2/8 = 1/4."
  },
  {
    "id": "bank-u3-q42",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 42,
    "modeTag": "Scenario",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "A game involves tossing 3 fair coins at once. What is the probability that exactly 1 head appears?",
    "options": [
      "3/16",
      "3/8",
      "1/2",
      "1/3"
    ],
    "correctAnswer": "B",
    "explanation": "Total outcomes = 2^3 = 8. Favourable = 3. Probability = 3/8."
  },
  {
    "id": "bank-u3-q43",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 43,
    "modeTag": "Scenario",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "At a magic show, a volunteer draws one card at random from a well-shuffled deck of 52 cards. What is the probability of drawing a spade?",
    "options": [
      "1/4",
      "1/2",
      "1/8",
      "1/9"
    ],
    "correctAnswer": "A",
    "explanation": "Favourable cards = 13 out of 52. Probability = 13/52 = 1/4."
  },
  {
    "id": "bank-u3-q44",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 44,
    "modeTag": "Basic",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "One card is drawn from a standard pack of 52 cards. Find the probability that it is a black king.",
    "options": [
      "1/53",
      "1/52",
      "1/26",
      "1/13"
    ],
    "correctAnswer": "C",
    "explanation": "Favourable cards = 2 out of 52. Probability = 2/52 = 1/26."
  },
  {
    "id": "bank-u3-q45",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 45,
    "modeTag": "Scenario",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "At a magic show, a volunteer draws one card at random from a well-shuffled deck of 52 cards. What is the probability of drawing a red card?",
    "options": [
      "1/5",
      "1",
      "1/3",
      "1/2"
    ],
    "correctAnswer": "D",
    "explanation": "Favourable cards = 26 out of 52. Probability = 26/52 = 1/2."
  },
  {
    "id": "bank-u3-q46",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 46,
    "modeTag": "Basic",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "One card is drawn from a standard pack of 52 cards. Find the probability that it is a red card.",
    "options": [
      "1/2",
      "1/4",
      "1/3",
      "1"
    ],
    "correctAnswer": "A",
    "explanation": "Favourable cards = 26 out of 52. Probability = 26/52 = 1/2."
  },
  {
    "id": "bank-u3-q47",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 47,
    "modeTag": "Scenario",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "A bag contains 4 red, 3 blue, 4 green balls. Two balls are drawn at random together. What is the probability that both balls are of the same colour?",
    "options": [
      "8/11",
      "3/11",
      "1/4",
      "3/23"
    ],
    "correctAnswer": "B",
    "explanation": "Total ways = 11C2 = 55. Favourable ways = 15. Probability = 15/55 = 3/11."
  },
  {
    "id": "bank-u3-q48",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 48,
    "modeTag": "Basic",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "A bag has 6 red, 4 blue balls. Two are drawn at random without replacement. Find the probability that none of the balls is red.",
    "options": [
      "1/7",
      "2/15",
      "13/15",
      "2/31"
    ],
    "correctAnswer": "B",
    "explanation": "Total ways = 10C2 = 45. Favourable ways = 6. Probability = 6/45 = 2/15."
  },
  {
    "id": "bank-u3-q49",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 49,
    "modeTag": "Scenario",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "A bag contains 3 red, 4 blue balls. Two balls are drawn at random together. What is the probability that both balls are red?",
    "options": [
      "1/15",
      "1/8",
      "1/7",
      "3/7"
    ],
    "correctAnswer": "C",
    "explanation": "Total ways = 7C2 = 21. Favourable ways = 3. Probability = 3/21 = 1/7."
  },
  {
    "id": "bank-u3-q50",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 50,
    "modeTag": "Basic",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "A bag has 6 red, 5 blue balls. Two are drawn at random without replacement. Find the probability that none of the balls is red.",
    "options": [
      "1/6",
      "1/5",
      "4/11",
      "2/11"
    ],
    "correctAnswer": "D",
    "explanation": "Total ways = 11C2 = 55. Favourable ways = 10. Probability = 10/55 = 2/11."
  },
  {
    "id": "bank-u3-q51",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 51,
    "modeTag": "Scenario",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "A bag contains 6 red, 5 blue, 3 green balls. Two balls are drawn at random together. What is the probability that one is red and the other is blue?",
    "options": [
      "61/91",
      "31/91",
      "15/91",
      "30/91"
    ],
    "correctAnswer": "D",
    "explanation": "Total ways = 14C2 = 91. Favourable ways = 30. Probability = 30/91."
  },
  {
    "id": "bank-u3-q52",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 52,
    "modeTag": "Scenario",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "Two machines in a factory work independently. Machine 1 works on a given day with probability 1/2 and machine 2 with probability 1/3. What is the probability that both work?",
    "options": [
      "1/2",
      "1/6",
      "5/6",
      "1/5"
    ],
    "correctAnswer": "B",
    "explanation": "P(both) = 1/2 × 1/3 = 1/6."
  },
  {
    "id": "bank-u3-q53",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 53,
    "modeTag": "Basic",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "Two independent events have probabilities 1/4 and 3/4. Find the probability that at least one occurs.",
    "options": [
      "13/15",
      "13/16",
      "15/16",
      "3/16"
    ],
    "correctAnswer": "B",
    "explanation": "P(at least one) = 1 − P(neither) = 1 − (1−1/4)(1−3/4) = 1 − 3/16 = 13/16."
  },
  {
    "id": "bank-u3-q54",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 54,
    "modeTag": "Scenario",
    "topic": "Probability",
    "topicId": "probability",
    "statement": "Two students attempt a problem independently. Their chances of solving it are 3/4 and 2/5. What is the probability that the problem is solved by at least one of them?",
    "options": [
      "3/20",
      "17/21",
      "17/40",
      "17/20"
    ],
    "correctAnswer": "D",
    "explanation": "P(at least one) = 1 − P(neither) = 1 − (1−3/4)(1−2/5) = 1 − 3/20 = 17/20."
  },
  {
    "id": "bank-u3-q55",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 55,
    "modeTag": "Scenario",
    "topic": "Number System",
    "topicId": "number-system-advanced",
    "statement": "A calculator displays the value of 25!. How many zeros are at the end of this number?",
    "options": [
      "4",
      "9",
      "6",
      "5"
    ],
    "correctAnswer": "C",
    "explanation": "Count factors of 5: ⌊25/5⌋ + ⌊25/25⌋ + … = 5 + 1 = 6."
  },
  {
    "id": "bank-u3-q56",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 56,
    "modeTag": "Basic",
    "topic": "Number System",
    "topicId": "number-system-advanced",
    "statement": "Find the number of trailing zeros in 60!.",
    "options": [
      "15",
      "17",
      "16",
      "14"
    ],
    "correctAnswer": "D",
    "explanation": "Count factors of 5: ⌊60/5⌋ + ⌊60/25⌋ + … = 12 + 2 = 14."
  },
  {
    "id": "bank-u3-q57",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 57,
    "modeTag": "Scenario",
    "topic": "Number System",
    "topicId": "number-system-advanced",
    "statement": "A calculator displays the value of 100!. How many zeros are at the end of this number?",
    "options": [
      "24",
      "48",
      "20",
      "26"
    ],
    "correctAnswer": "A",
    "explanation": "Count factors of 5: ⌊100/5⌋ + ⌊100/25⌋ + … = 20 + 4 = 24."
  },
  {
    "id": "bank-u3-q58",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 58,
    "modeTag": "Scenario",
    "topic": "Number System",
    "topicId": "number-system-advanced",
    "statement": "A hash function uses the remainder when 3^49 is divided by 10. What value does it output?",
    "options": [
      "4",
      "2",
      "3",
      "0"
    ],
    "correctAnswer": "C",
    "explanation": "Remainders of 3^1, 3^2, … modulo 10 are [3, 9, 7, 1] and then repeat (cycle length 4). 49 mod 4 = 1, so the remainder is 3."
  },
  {
    "id": "bank-u3-q59",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 59,
    "modeTag": "Basic",
    "topic": "Number System",
    "topicId": "number-system-advanced",
    "statement": "Find the remainder when 9^128 is divided by 5.",
    "options": [
      "3",
      "2",
      "4",
      "1"
    ],
    "correctAnswer": "D",
    "explanation": "Remainders of 9^1, 9^2, … modulo 5 are [4, 1] and then repeat (cycle length 2). 128 mod 2 = 0, so the remainder is 1."
  },
  {
    "id": "bank-u3-q60",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 60,
    "modeTag": "Scenario",
    "topic": "Number System",
    "topicId": "number-system-advanced",
    "statement": "A hash function uses the remainder when 9^133 is divided by 5. What value does it output?",
    "options": [
      "1",
      "3",
      "2",
      "4"
    ],
    "correctAnswer": "D",
    "explanation": "Remainders of 9^1, 9^2, … modulo 5 are [4, 1] and then repeat (cycle length 2). 133 mod 2 = 1, so the remainder is 4."
  },
  {
    "id": "bank-u3-q61",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 61,
    "modeTag": "Scenario",
    "topic": "Number System",
    "topicId": "number-system-advanced",
    "statement": "Tickets numbered 84 to 554 are issued, and every ticket whose number is a multiple of 9 wins a prize. How many winning tickets are there?",
    "options": [
      "53",
      "62",
      "67",
      "52"
    ],
    "correctAnswer": "D",
    "explanation": "⌊554/9⌋ − ⌊83/9⌋ = 61 − 9 = 52."
  },
  {
    "id": "bank-u3-q62",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 62,
    "modeTag": "Basic",
    "topic": "Number System",
    "topicId": "number-system-advanced",
    "statement": "How many multiples of 3 lie between 31 and 359 (both inclusive)?",
    "options": [
      "139",
      "218",
      "109",
      "99"
    ],
    "correctAnswer": "C",
    "explanation": "⌊359/3⌋ − ⌊30/3⌋ = 119 − 10 = 109."
  },
  {
    "id": "bank-u3-q63",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 63,
    "modeTag": "Scenario",
    "topic": "Number System",
    "topicId": "number-system-advanced",
    "statement": "Tickets numbered 16 to 333 are issued, and every ticket whose number is a multiple of 7 wins a prize. How many winning tickets are there?",
    "options": [
      "37",
      "45",
      "46",
      "53"
    ],
    "correctAnswer": "B",
    "explanation": "⌊333/7⌋ − ⌊15/7⌋ = 47 − 2 = 45."
  },
  {
    "id": "bank-u3-q64",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 64,
    "modeTag": "Scenario",
    "topic": "Number System",
    "topicId": "number-system-advanced",
    "statement": "A 4-digit serial number must be divisible by 29. What is the smallest such number?",
    "options": [
      "1014",
      "1217",
      "813",
      "1015"
    ],
    "correctAnswer": "D",
    "explanation": "1000 ÷ 29 leaves remainder 14. Add 15: 1015."
  },
  {
    "id": "bank-u3-q65",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 65,
    "modeTag": "Basic",
    "topic": "Number System",
    "topicId": "number-system-advanced",
    "statement": "Find the greatest 4-digit number which leaves remainder 21 when divided by 28.",
    "options": [
      "9979",
      "19978",
      "9999",
      "9989"
    ],
    "correctAnswer": "D",
    "explanation": "(9999 − 21) = 9978; its remainder on dividing by 28 is 10. Subtract it from 9999: 9989. Check: 9989 mod 28 = 21."
  },
  {
    "id": "bank-u3-q66",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 66,
    "modeTag": "Scenario",
    "topic": "Number System",
    "topicId": "number-system-advanced",
    "statement": "Find the greatest 3-digit number divisible by 12.",
    "options": [
      "997",
      "1194",
      "996",
      "798"
    ],
    "correctAnswer": "C",
    "explanation": "999 ÷ 12 leaves remainder 3. Subtract it: 999 − 3 = 996."
  },
  {
    "id": "bank-u3-q67",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 67,
    "modeTag": "Scenario",
    "topic": "Number System",
    "topicId": "number-system-advanced",
    "statement": "Tickets with 4 consecutive integers were sold and their total was 102. What is the largest number?",
    "options": [
      "33",
      "25",
      "27",
      "29"
    ],
    "correctAnswer": "C",
    "explanation": "Middle-term method: average = 102/4 = 25.5; the numbers differ by 1, so the largest is 27."
  },
  {
    "id": "bank-u3-q68",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 68,
    "modeTag": "Basic",
    "topic": "Number System",
    "topicId": "number-system-advanced",
    "statement": "The sum of 3 consecutive integers is 84. Find the largest of them.",
    "options": [
      "28",
      "25",
      "29",
      "39"
    ],
    "correctAnswer": "C",
    "explanation": "Middle-term method: average = 84/3 = 28; the numbers differ by 1, so the largest is 29."
  },
  {
    "id": "bank-u3-q69",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 69,
    "modeTag": "Scenario",
    "topic": "Ages",
    "topicId": "numbers-basics",
    "statement": "The sum of the ages of two brothers is 27 years and one is 7 years older than the other. What is the age of the elder brother?",
    "options": [
      "18 years",
      "16 years",
      "27 years",
      "17 years"
    ],
    "correctAnswer": "D",
    "explanation": "Elder = (sum + difference)/2 = (27 + 7)/2 = 17 years."
  },
  {
    "id": "bank-u3-q70",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 70,
    "modeTag": "Basic",
    "topic": "Ages",
    "topicId": "numbers-basics",
    "statement": "The sum of ages of A and B is 66 years and A is 8 years older than B. Find A's age.",
    "options": [
      "34 years",
      "43 years",
      "37 years",
      "31 years"
    ],
    "correctAnswer": "C",
    "explanation": "Elder = (sum + difference)/2 = (66 + 8)/2 = 37 years."
  },
  {
    "id": "bank-u3-q71",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 71,
    "modeTag": "Scenario",
    "topic": "Ages",
    "topicId": "numbers-basics",
    "statement": "A father is 4 times as old as his son. After 3 years, the father will be 3 times as old as the son. What is the son's present age?",
    "options": [
      "6 years",
      "7 years",
      "8 years",
      "12 years"
    ],
    "correctAnswer": "A",
    "explanation": "Let son = x. 4x + 3 = 3(x + 3) ⇒ x = 6 ⇒ x = 6. Check: father 24, after 3 years 27 = 3 × 9."
  },
  {
    "id": "bank-u3-q72",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 72,
    "modeTag": "Basic",
    "topic": "Ages",
    "topicId": "numbers-basics",
    "statement": "Present age of a father is 6 times his son's age. After 15 years it will be 3 times. Find the son's present age.",
    "options": [
      "0 years",
      "20 years",
      "9 years",
      "10 years"
    ],
    "correctAnswer": "D",
    "explanation": "Let son = x. 6x + 15 = 3(x + 15) ⇒ 3x = 30 ⇒ x = 10. Check: father 60, after 15 years 75 = 3 × 25."
  },
  {
    "id": "bank-u3-q73",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 73,
    "modeTag": "Scenario",
    "topic": "Ages",
    "topicId": "numbers-basics",
    "statement": "A father is 5 times as old as his son. After 12 years, the father will be 3 times as old as the son. What is the son's present age?",
    "options": [
      "11 years",
      "10 years",
      "12 years",
      "15 years"
    ],
    "correctAnswer": "C",
    "explanation": "Let son = x. 5x + 12 = 3(x + 12) ⇒ 2x = 24 ⇒ x = 12. Check: father 60, after 12 years 72 = 3 × 24."
  },
  {
    "id": "bank-u3-q74",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 74,
    "modeTag": "Scenario",
    "topic": "Ages",
    "topicId": "numbers-basics",
    "statement": "The present ages of two friends are in the ratio 2:1. After 4 years, the sum of their ages will be 35. What is the present age of the elder friend?",
    "options": [
      "21 years",
      "17 years",
      "18 years",
      "8 years"
    ],
    "correctAnswer": "C",
    "explanation": "Present sum = 35 − 2×4 = 27; one part = 27/3 = 9; elder = 2 × 9 = 18 years."
  },
  {
    "id": "bank-u3-q75",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 75,
    "modeTag": "Basic",
    "topic": "Ages",
    "topicId": "numbers-basics",
    "statement": "The ratio of ages of A and B is 5:4 and their sum is 36. Find the age of A.",
    "options": [
      "20 years",
      "18 years",
      "10 years",
      "21 years"
    ],
    "correctAnswer": "A",
    "explanation": "Total parts = 9; one part = 36/9 = 4. Elder = 5 × 4 = 20 years."
  },
  {
    "id": "bank-u3-q76",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 76,
    "modeTag": "Scenario",
    "topic": "Ages",
    "topicId": "numbers-basics",
    "statement": "The ages of two cousins are in the ratio 5:2 and the sum of their ages is 42 years. What is the age of the elder cousin?",
    "options": [
      "40 years",
      "30 years",
      "31 years",
      "27 years"
    ],
    "correctAnswer": "B",
    "explanation": "Total parts = 7; one part = 42/7 = 6. Elder = 5 × 6 = 30 years."
  },
  {
    "id": "bank-u3-q77",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 77,
    "modeTag": "Scenario",
    "topic": "Ages",
    "topicId": "numbers-basics",
    "statement": "The average age of 6 employees in a team is 20 years. A member aged 25 years leaves. What is the average age of the remaining team?",
    "options": [
      "19 years",
      "17 years",
      "21 years",
      "22 years"
    ],
    "correctAnswer": "A",
    "explanation": "Total = 6×20 = 120. New total = 95, number = 5. Average = 19."
  },
  {
    "id": "bank-u3-q78",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 78,
    "modeTag": "Basic",
    "topic": "Ages",
    "topicId": "numbers-basics",
    "statement": "The average age of 8 persons is 30. A person aged 51 leaves. Find the new average.",
    "options": [
      "33 years",
      "29 years",
      "27 years",
      "37 years"
    ],
    "correctAnswer": "C",
    "explanation": "Total = 8×30 = 240. New total = 189, number = 7. Average = 27."
  },
  {
    "id": "bank-u3-q79",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 79,
    "modeTag": "Scenario",
    "topic": "Speed, Time & Distance",
    "topicId": "speed-time-distance",
    "statement": "Convert 30 m/s into km/h.",
    "options": [
      "113 km/h",
      "108 km/h",
      "138 km/h",
      "107 km/h"
    ],
    "correctAnswer": "B",
    "explanation": "m/s × 18/5 = km/h: 30 × 18/5 = 108 km/h."
  },
  {
    "id": "bank-u3-q80",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 80,
    "modeTag": "Basic",
    "topic": "Speed, Time & Distance",
    "topicId": "speed-time-distance",
    "statement": "A person covers 180 km in 4 hours. Find the speed.",
    "options": [
      "44 km/h",
      "45 km/h",
      "46 km/h",
      "90 km/h"
    ],
    "correctAnswer": "B",
    "explanation": "Speed = distance ÷ time = 180 ÷ 4 = 45 km/h."
  },
  {
    "id": "bank-u3-q81",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 81,
    "modeTag": "Scenario",
    "topic": "Speed, Time & Distance",
    "topicId": "speed-time-distance",
    "statement": "A bus travels at 30 km/h for 4 hours. How far does it go?",
    "options": [
      "120 km",
      "240 km",
      "130 km",
      "156 km"
    ],
    "correctAnswer": "A",
    "explanation": "Distance = speed × time = 30 × 4 = 120 km."
  },
  {
    "id": "bank-u3-q82",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 82,
    "modeTag": "Scenario",
    "topic": "Speed, Time & Distance",
    "topicId": "speed-time-distance",
    "statement": "A delivery van goes from the depot to a town at 20 km/h and returns by the same route at 30 km/h. What is its average speed for the round trip?",
    "options": [
      "24 km/h",
      "25 km/h",
      "26 km/h",
      "22 km/h"
    ],
    "correctAnswer": "A",
    "explanation": "For equal distances, average speed = 2ab/(a+b) = 2×20×30/(20+30) = 24 km/h. (It is not the simple average 25.)"
  },
  {
    "id": "bank-u3-q83",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 83,
    "modeTag": "Basic",
    "topic": "Speed, Time & Distance",
    "topicId": "speed-time-distance",
    "statement": "A man travels a certain distance at 45 km/h and returns at 90 km/h. Find his average speed for the whole journey.",
    "options": [
      "62 km/h",
      "60 km/h",
      "67 km/h",
      "58 km/h"
    ],
    "correctAnswer": "B",
    "explanation": "For equal distances, average speed = 2ab/(a+b) = 2×45×90/(45+90) = 60 km/h. (It is not the simple average 67.5.)"
  },
  {
    "id": "bank-u3-q84",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 84,
    "modeTag": "Scenario",
    "topic": "Speed, Time & Distance",
    "topicId": "speed-time-distance",
    "statement": "Two trains 30 m and 180 m long run on parallel tracks in opposite directions at 72 km/h and 54 km/h. How long will they take to cross each other completely?",
    "options": [
      "8 s",
      "11 s",
      "7 s",
      "6 s"
    ],
    "correctAnswer": "D",
    "explanation": "Relative speed = 72+54 = 126 km/h = 35 m/s. Distance = 30+180 = 210 m. Time = 210/35 = 6 s."
  },
  {
    "id": "bank-u3-q85",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 85,
    "modeTag": "Basic",
    "topic": "Speed, Time & Distance",
    "topicId": "speed-time-distance",
    "statement": "A train 60 m long running at 36 km/h crosses a platform of length 240 m. Find the time taken.",
    "options": [
      "60 s",
      "30 s",
      "29 s",
      "36 s"
    ],
    "correctAnswer": "B",
    "explanation": "Distance = 60 + 240 = 300 m. Speed = 10 m/s. Time = 300/10 = 30 s."
  },
  {
    "id": "bank-u3-q86",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 86,
    "modeTag": "Scenario",
    "topic": "Speed, Time & Distance",
    "topicId": "speed-time-distance",
    "statement": "A 90 m long train moving at 54 km/h crosses a platform 270 m long. How many seconds does it take?",
    "options": [
      "23 s",
      "26 s",
      "20 s",
      "24 s"
    ],
    "correctAnswer": "D",
    "explanation": "Distance = 90 + 270 = 360 m. Speed = 15 m/s. Time = 360/15 = 24 s."
  },
  {
    "id": "bank-u3-q87",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 87,
    "modeTag": "Basic",
    "topic": "Speed, Time & Distance",
    "topicId": "speed-time-distance",
    "statement": "Two trains of lengths 120 m and 130 m move in opposite directions at 45 km/h and 45 km/h. Find the time they take to cross each other.",
    "options": [
      "9 s",
      "12 s",
      "8 s",
      "10 s"
    ],
    "correctAnswer": "D",
    "explanation": "Relative speed = 45+45 = 90 km/h = 25 m/s. Distance = 120+130 = 250 m. Time = 250/25 = 10 s."
  },
  {
    "id": "bank-u3-q88",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 88,
    "modeTag": "Scenario",
    "topic": "Speed, Time & Distance",
    "topicId": "speed-time-distance",
    "statement": "A boatman rows downstream at 12 km/h and upstream at 8 km/h. What is the speed of the stream?",
    "options": [
      "0 km/h",
      "12 km/h",
      "2 km/h",
      "4 km/h"
    ],
    "correctAnswer": "C",
    "explanation": "Speed of stream = (downstream − upstream)/2 = (12 − 8)/2 = 2 km/h."
  },
  {
    "id": "bank-u3-q89",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 89,
    "modeTag": "Basic",
    "topic": "Speed, Time & Distance",
    "topicId": "speed-time-distance",
    "statement": "A boat's speed in still water is 20 km/h and the stream speed is 4 km/h. Find the time to travel 96 km downstream.",
    "options": [
      "6 hours",
      "4 hours",
      "5 hours",
      "3 hours"
    ],
    "correctAnswer": "B",
    "explanation": "Downstream speed = 20+4 = 24 km/h. Time = 96/24 = 4 hours."
  },
  {
    "id": "bank-u3-q90",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 90,
    "modeTag": "Scenario",
    "topic": "Speed, Time & Distance",
    "topicId": "speed-time-distance",
    "statement": "Two towns are 180 km apart. Two cars start at the same time from the towns towards each other at 30 km/h and 60 km/h. After how many hours will they meet?",
    "options": [
      "2 hours",
      "7 hours",
      "3 hours",
      "1 hours"
    ],
    "correctAnswer": "A",
    "explanation": "Relative speed = 30+60 = 90 km/h. Time = 180/90 = 2 hours."
  },
  {
    "id": "bank-u3-q91",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 91,
    "modeTag": "Basic",
    "topic": "Speed, Time & Distance",
    "topicId": "speed-time-distance",
    "statement": "A is 20 km behind B. A runs at 50 km/h and B at 45 km/h in the same direction. In how many hours will A catch B?",
    "options": [
      "4 hours",
      "7 hours",
      "2 hours",
      "3 hours"
    ],
    "correctAnswer": "A",
    "explanation": "Relative speed = 50 − 45 = 5 km/h. Time = 20/5 = 4 hours."
  },
  {
    "id": "bank-u3-q92",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 92,
    "modeTag": "Scenario",
    "topic": "Speed, Time & Distance",
    "topicId": "speed-time-distance",
    "statement": "A police car starts 45 km behind a thief's car. The car travels at 60 km/h and the thief at 45 km/h in the same direction. After how many hours is the thief caught?",
    "options": [
      "2 hours",
      "4 hours",
      "6 hours",
      "3 hours"
    ],
    "correctAnswer": "D",
    "explanation": "Relative speed = 60 − 45 = 15 km/h. Time = 45/15 = 3 hours."
  },
  {
    "id": "bank-u3-q93",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 93,
    "modeTag": "Scenario",
    "topic": "Percentage",
    "topicId": "percentage",
    "statement": "The population of a town is 20000. It grows by 10% in the first year and by 30% in the second year. What is the population after 2 years?",
    "options": [
      "28601",
      "28605",
      "28600",
      "31460"
    ],
    "correctAnswer": "C",
    "explanation": "After year 1: 20000 × 110/100 = 22000. After year 2: × 130/100 = 28600."
  },
  {
    "id": "bank-u3-q94",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 94,
    "modeTag": "Scenario",
    "topic": "Percentage",
    "topicId": "percentage",
    "statement": "A student scored 116 marks out of 580. What is her percentage?",
    "options": [
      "40%",
      "21%",
      "18%",
      "20%"
    ],
    "correctAnswer": "D",
    "explanation": "Percentage = 116/580 × 100 = 20%."
  },
  {
    "id": "bank-u3-q95",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 95,
    "modeTag": "Basic",
    "topic": "Percentage",
    "topicId": "percentage",
    "statement": "Find 35% of 2700.",
    "options": [
      "1227",
      "1133",
      "757",
      "945"
    ],
    "correctAnswer": "D",
    "explanation": "35% of 2700 = 35/100 × 2700 = 945."
  },
  {
    "id": "bank-u3-q96",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 96,
    "modeTag": "Scenario",
    "topic": "Percentage",
    "topicId": "percentage",
    "statement": "A shop raises the price of an item by 20% and later reduces the new price by 10%. What is the net percentage change in the original price?",
    "options": [
      "4% increase",
      "10% increase",
      "13% increase",
      "8% increase"
    ],
    "correctAnswer": "D",
    "explanation": "Take the price as 100: 100 → 120 → 108. Net increase = 8%."
  },
  {
    "id": "bank-u3-q97",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 97,
    "modeTag": "Basic",
    "topic": "Percentage",
    "topicId": "percentage",
    "statement": "A price is increased by 10% and then decreased by 10%. Find the net change %.",
    "options": [
      "1% decrease",
      "3% decrease",
      "6% decrease",
      "0% decrease"
    ],
    "correctAnswer": "A",
    "explanation": "Take the price as 100: 100 → 110 → 99. Net decrease = 1%."
  },
  {
    "id": "bank-u3-q98",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 98,
    "modeTag": "Scenario",
    "topic": "Percentage",
    "topicId": "percentage",
    "statement": "The price of sugar rises by 300%. By what percentage must a family reduce its consumption so that its monthly spending on sugar stays unchanged?",
    "options": [
      "85%",
      "75%",
      "82%",
      "76%"
    ],
    "correctAnswer": "B",
    "explanation": "Reduction % = p/(100+p) × 100 = 300/400 × 100 = 75%."
  },
  {
    "id": "bank-u3-q99",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 99,
    "modeTag": "Scenario",
    "topic": "Percentage",
    "topicId": "percentage",
    "statement": "A student got 245 marks and failed by 35 marks. The pass mark is 40% of the total. What is the maximum mark of the paper?",
    "options": [
      "1400",
      "700",
      "701",
      "910"
    ],
    "correctAnswer": "B",
    "explanation": "Pass mark = 245 + 35 = 280. 40% of max = 280 ⇒ max = 280 × 100/40 = 700."
  },
  {
    "id": "bank-u3-q100",
    "unitId": "unit-3",
    "unitNumber": 3,
    "questionNumber": 100,
    "modeTag": "Basic",
    "topic": "Percentage",
    "topicId": "percentage",
    "statement": "A candidate scores 481 marks and fails by 14 marks. If the pass percentage is 45%, find the maximum marks.",
    "options": [
      "1090",
      "1430",
      "1100",
      "990"
    ],
    "correctAnswer": "C",
    "explanation": "Pass mark = 481 + 14 = 495. 45% of max = 495 ⇒ max = 495 × 100/45 = 1100."
  }
];
