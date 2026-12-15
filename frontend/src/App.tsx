import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { DashboardLayout } from './components/layout/DashboardLayout';

// Auth pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

// Student pages
import { StudentDashboard } from './pages/student/StudentDashboard';
import { AssessmentList } from './pages/student/AssessmentList';
import { AssessmentTake } from './pages/student/AssessmentTake';
import { AssessmentResultView } from './pages/student/AssessmentResultView';
import { StudentPractice } from './pages/student/StudentPractice';
import { StudentSubmissions } from './pages/student/StudentSubmissions';
import { StudentPerformance } from './pages/student/StudentPerformance';
import { StudentProfile } from './pages/student/StudentProfile';
import { TopicList } from './pages/student/aptitude/TopicList';
import { Quantitative } from './pages/student/aptitude/Quantitative';
import { LogicalReasoning } from './pages/student/aptitude/LogicalReasoning';
import { Verbal } from './pages/student/aptitude/Verbal';
import { DataInterpretation } from './pages/student/aptitude/DataInterpretation';
import { Puzzles } from './pages/student/aptitude/Puzzles';
import { FullAssessment } from './pages/student/aptitude/FullAssessment';
import { LessonView } from './pages/student/aptitude/LessonView';
import { TopicExplanationPage } from './pages/student/aptitude/TopicExplanationPage';
import {
  AptitudeMasteryGuide,
  LogicalReasoningGuide,
} from './pages/student/aptitude/LogicalReasoningGuide';
import { PlacementTraining } from './pages/student/PlacementTraining';
import { CodingPrep } from './pages/student/CodingPrep';
import { AiTutorPage } from './pages/student/AiTutorPage';
import { VideoLessonPage } from './pages/student/VideoLessonPage';

// Admin pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AiKnowledgeAdmin } from './pages/admin/AiKnowledgeAdmin';
import { QuestionList } from './pages/admin/QuestionList';
import { QuestionForm } from './pages/admin/QuestionForm';
import { AssessmentList as AdminAssessmentList } from './pages/admin/AssessmentList';
import { AssessmentForm } from './pages/admin/AssessmentForm';
import { StudentList } from './pages/admin/StudentList';
import { BatchList } from './pages/admin/BatchList';
import { ResultList } from './pages/admin/ResultList';
import { SubmissionList } from './pages/admin/SubmissionList';
import { ReportGenerator } from './pages/admin/ReportGenerator';
import { AuditLogView } from './pages/admin/AuditLogView';
import { AptitudeQuestionList } from './pages/admin/AptitudeQuestionList';
import { PlacementTrainingAdmin } from './pages/admin/PlacementTrainingAdmin';

// Protected Route Guard
const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  allowedRole?: 'ADMIN' | 'STUDENT';
}> = ({ children, allowedRole }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Prevent students from accessing admin pages & vice versa
  if (allowedRole && user?.role !== allowedRole) {
    if (user?.role === 'ADMIN') {
      return <Navigate to="/admin/dashboard" replace />;
    } else {
      return <Navigate to="/student/dashboard" replace />;
    }
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to={isAdmin ? '/admin/dashboard' : '/student/dashboard'} replace />
          ) : (
            <LoginPage />
          )
        }
      />
      <Route
        path="/register"
        element={
          isAuthenticated ? (
            <Navigate to="/student/dashboard" replace />
          ) : (
            <RegisterPage />
          )
        }
      />

      {/* Standalone Proctored Assessment Taking Workspace (No Dashboard Chrome) */}
      <Route
        path="/student/assessment/:id"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <AssessmentTake />
          </ProtectedRoute>
        }
      />

      {/* Student Protected Portal */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/student/dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="assessments" element={<AssessmentList />} />
        <Route path="assessment/:id/result" element={<AssessmentResultView />} />
        <Route path="practice" element={<StudentPractice />} />
        <Route path="submissions" element={<StudentSubmissions />} />
        <Route path="performance" element={<StudentPerformance />} />
        <Route path="aptitude" element={<TopicList />} />
        <Route path="aptitude/learn/:categoryKey" element={<LessonView />} />
        <Route path="aptitude/learn/:categoryKey/:lessonId" element={<LessonView />} />
        <Route path="aptitude/explain/:categoryKey" element={<TopicExplanationPage />} />
        <Route path="aptitude/explain/:categoryKey/:lessonId" element={<TopicExplanationPage />} />
        <Route path="aptitude/guide" element={<AptitudeMasteryGuide defaultUnit="all" />} />
        <Route path="aptitude/guide/:unitId" element={<AptitudeMasteryGuide />} />
        <Route path="aptitude/guide/:unitId/:topicId" element={<AptitudeMasteryGuide />} />
        <Route path="aptitude/unit-1" element={<AptitudeMasteryGuide defaultUnit="unit-1" />} />
        <Route path="aptitude/unit-2" element={<AptitudeMasteryGuide defaultUnit="unit-2" />} />
        <Route path="aptitude/unit-3" element={<AptitudeMasteryGuide defaultUnit="unit-3" />} />
        <Route path="aptitude/unit-4" element={<AptitudeMasteryGuide defaultUnit="unit-4" />} />
        <Route path="aptitude/unit-5" element={<AptitudeMasteryGuide defaultUnit="unit-5" />} />
        <Route path="aptitude/quantitative" element={<Quantitative />} />
        <Route path="aptitude/logical" element={<LogicalReasoning />} />
        <Route path="aptitude/logical-reasoning" element={<LogicalReasoningGuide />} />
        <Route path="aptitude/logical-reasoning/:topicId" element={<LogicalReasoningGuide />} />
        <Route path="aptitude/verbal" element={<Verbal />} />
        <Route path="aptitude/data-interpretation" element={<DataInterpretation />} />
        <Route path="aptitude/puzzles" element={<Puzzles />} />
        <Route path="aptitude/full-assessment" element={<FullAssessment />} />
        <Route path="placement-training" element={<PlacementTraining />} />
        <Route path="coding-prep" element={<CodingPrep />} />
        <Route path="coding-prep/:topicSlug" element={<CodingPrep />} />
        <Route path="coding-prep/:topicSlug/:problemSlug" element={<CodingPrep />} />
        <Route path="ai-tutor" element={<AiTutorPage />} />
        <Route path="ai-tutor/:conversationId" element={<AiTutorPage />} />
        <Route path="video-lesson/:topicId?" element={<VideoLessonPage />} />
        <Route path="reports" element={<Navigate to="/student/dashboard" replace />} />
      </Route>

      {/* Admin Protected Portal */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="ai-management" element={<AiKnowledgeAdmin />} />
        <Route path="questions" element={<QuestionList />} />
        <Route path="questions/create" element={<QuestionForm />} />
        <Route path="questions/:id/edit" element={<QuestionForm />} />
        <Route path="aptitude" element={<AptitudeQuestionList />} />
        <Route path="assessments" element={<AdminAssessmentList />} />
        <Route path="assessments/create" element={<AssessmentForm />} />
        <Route path="assessments/:id/edit" element={<AssessmentForm />} />
        <Route path="students" element={<StudentList />} />
        <Route path="batches" element={<BatchList />} />
        <Route path="results" element={<ResultList />} />
        <Route path="submissions" element={<SubmissionList />} />
        <Route path="reports" element={<ReportGenerator />} />
        <Route path="feedback" element={<ReportGenerator defaultTab="feedback" />} />
        <Route path="audit-logs" element={<AuditLogView />} />
        <Route path="placement-training" element={<PlacementTrainingAdmin />} />
      </Route>

      {/* Default Catch-all */}
      <Route
        path="*"
        element={
          isAuthenticated ? (
            <Navigate to={isAdmin ? '/admin/dashboard' : '/student/dashboard'} replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
};
