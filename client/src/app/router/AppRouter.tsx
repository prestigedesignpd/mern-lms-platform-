import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AdminDashboardLayout } from "@/layouts/AdminDashboardLayout";
import { EducatorDashboardLayout } from "@/layouts/EducatorDashboardLayout";
import { PublicLayout } from "@/layouts/PublicLayout";
import { StudentDashboardLayout } from "@/layouts/StudentDashboardLayout";
import { CategoriesPage } from "@/pages/admin/categories/CategoriesPage";
import { CourseApprovalPage } from "@/pages/admin/courses/CourseApprovalPage";
import { CoursesManagementPage } from "@/pages/admin/courses/CoursesManagementPage";
import { AdminDashboardPage } from "@/pages/admin/dashboard/AdminDashboardPage";
import { AdminNotificationsPage } from "@/pages/admin/notifications/AdminNotificationsPage";
import { TransactionsPage } from "@/pages/admin/payments/TransactionsPage";
import { WithdrawalsManagementPage } from "@/pages/admin/payments/WithdrawalsManagementPage";
import { AdminReportsPage } from "@/pages/admin/reports/AdminReportsPage";
import { AdminSettingsPage } from "@/pages/admin/settings/AdminSettingsPage";
import { UserDetailsPage } from "@/pages/admin/users/UserDetailsPage";
import { UsersPage } from "@/pages/admin/users/UsersPage";
import { ForgotPasswordPage } from "@/pages/auth/ForgotPasswordPage";
import { LoginPage } from "@/pages/auth/LoginPage";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { ResetPasswordPage } from "@/pages/auth/ResetPasswordPage";
import { UnauthorizedPage } from "@/pages/auth/UnauthorizedPage";
import { VerifyEmailPage } from "@/pages/auth/VerifyEmailPage";
import { NotFoundPage } from "@/pages/errors/NotFoundPage";
import { AnalyticsPage } from "@/pages/educator/analytics/AnalyticsPage";
import { CreateCoursePage } from "@/pages/educator/courses/CreateCoursePage";
import { EditCoursePage } from "@/pages/educator/courses/EditCoursePage";
import { MyCoursesPage as EducatorMyCoursesPage } from "@/pages/educator/courses/MyCoursesPage";
import { CreateLessonPage } from "@/pages/educator/curriculum/CreateLessonPage";
import { CurriculumPage } from "@/pages/educator/curriculum/CurriculumPage";
import { EducatorDashboardPage } from "@/pages/educator/dashboard/EducatorDashboardPage";
import { EarningsPage } from "@/pages/educator/earnings/EarningsPage";
import { WithdrawalsPage } from "@/pages/educator/earnings/WithdrawalsPage";
import { MessagesPage } from "@/pages/educator/messages/MessagesPage";
import { EducatorSettingsPage } from "@/pages/educator/settings/EducatorSettingsPage";
import { StudentsPage } from "@/pages/educator/students/StudentsPage";
import { AboutPage } from "@/pages/public/AboutPage";
import { CheckoutPage } from "@/pages/public/CheckoutPage";
import { ContactPage } from "@/pages/public/ContactPage";
import { CourseDetailsPage } from "@/pages/public/CourseDetailsPage";
import { CoursesPage } from "@/pages/public/CoursesPage";
import { FAQPage } from "@/pages/public/FAQPage";
import { HomePage } from "@/pages/public/HomePage";
import { InstructorDetailsPage } from "@/pages/public/InstructorDetailsPage";
import { InstructorsPage } from "@/pages/public/InstructorsPage";
import { PaymentFailedPage } from "@/pages/public/PaymentFailedPage";
import { PaymentSuccessPage } from "@/pages/public/PaymentSuccessPage";
import { PricingPage } from "@/pages/public/PricingPage";
import { PrivacyPage } from "@/pages/public/PrivacyPage";
import { TermsPage } from "@/pages/public/TermsPage";
import { CertificateDetailsPage } from "@/pages/student/certificates/CertificateDetailsPage";
import { CertificatesPage } from "@/pages/student/certificates/CertificatesPage";
import { CompletedCoursesPage } from "@/pages/student/courses/CompletedCoursesPage";
import { MyCoursesPage } from "@/pages/student/courses/MyCoursesPage";
import { StudentDashboardPage } from "@/pages/student/dashboard/StudentDashboardPage";
import { LearnPage } from "@/pages/student/learning/LearnPage";
import { NotificationsPage } from "@/pages/student/notifications/NotificationsPage";
import { PaymentHistoryPage } from "@/pages/student/payments/PaymentHistoryPage";
import { StudentSettingsPage } from "@/pages/student/settings/StudentSettingsPage";
import { WishlistPage } from "@/pages/student/wishlist/WishlistPage";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public pages */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:slug" element={<CourseDetailsPage />} />
          <Route path="/instructors" element={<InstructorsPage />} />
          <Route path="/instructors/:slug" element={<InstructorDetailsPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/checkout/:slug" element={<CheckoutPage />} />
          <Route path="/checkout/success" element={<PaymentSuccessPage />} />
          <Route path="/checkout/failed" element={<PaymentFailedPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Student Dashboard */}
        <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
          <Route path="/student" element={<StudentDashboardLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<StudentDashboardPage />} />
            <Route path="courses" element={<MyCoursesPage />} />
            <Route path="learn/:slug" element={<LearnPage />} />
            <Route path="completed" element={<CompletedCoursesPage />} />
            <Route path="wishlist" element={<WishlistPage />} />
            <Route path="certificates" element={<CertificatesPage />} />
            <Route path="certificates/:id" element={<CertificateDetailsPage />} />
            <Route path="payments" element={<PaymentHistoryPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="settings" element={<StudentSettingsPage />} />
          </Route>
        </Route>

        {/* Educator Dashboard */}
        <Route element={<ProtectedRoute allowedRoles={["educator"]} />}>
          <Route path="/educator" element={<EducatorDashboardLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<EducatorDashboardPage />} />
            <Route path="courses" element={<EducatorMyCoursesPage />} />
            <Route path="courses/new" element={<CreateCoursePage />} />
            <Route path="courses/:slug/edit" element={<EditCoursePage />} />
            <Route path="courses/:slug/curriculum" element={<CurriculumPage />} />
            <Route path="courses/:slug/lessons" element={<CreateLessonPage />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="earnings" element={<EarningsPage />} />
            <Route path="withdrawals" element={<WithdrawalsPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="settings" element={<EducatorSettingsPage />} />
          </Route>
        </Route>

        {/* Admin Dashboard */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboardLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="users/:id" element={<UserDetailsPage />} />
            <Route path="courses" element={<CoursesManagementPage />} />
            <Route path="approvals" element={<CourseApprovalPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="withdrawals" element={<WithdrawalsManagementPage />} />
            <Route path="transactions" element={<TransactionsPage />} />
            <Route path="notifications" element={<AdminNotificationsPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>

        {/* Auth & access pages */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
      </Routes>
    </BrowserRouter>
  );
}
