import { api } from './api';
import { CodingLanguage } from '../data/codingPrep/codingPrepTypes';

export interface RunTestCaseResult {
  testCaseId: string;
  orderIndex: number;
  isHidden: boolean;
  status: 'PASSED' | 'FAILED' | 'ERROR';
  input?: string;
  expectedOutput?: string;
  actualOutput?: string;
  executionTime: number;
  memoryUsed?: number;
  error?: string;
}

export const codingPrepApi = {
  async runCode(payload: {
    problemId: string;
    language: CodingLanguage;
    sourceCode: string;
    customInput?: string;
  }) {
    const res = await api.post('/coding-prep/run', payload);
    return res.data;
  },

  async submitCode(payload: {
    problemId: string;
    language: CodingLanguage;
    sourceCode: string;
  }) {
    const res = await api.post('/coding-prep/submit', payload);
    return res.data;
  },
};
