import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Login } from "./Pages/public/Login";

import { Register } from "./Pages/public/Register";

import { useAuth } from "./hooks/useAuth";
import { Navigate } from "react-router-dom";
import Home from "./Pages/Home";

import Layout from "./Pages/Layout";

import { Toaster } from "react-hot-toast";

////!!!!!!!!
import "remixicon/fonts/remixicon.css";
import Homepage from "./Pages/Home.jsx";

import Home2 from "./Pages/HomeAfterLogin/Home2";

import LoginPage from "./Pages/Loginpage";
import Forgotpassword from "./Pages/Forgotpassword";
import SendEmailStatus from "./Pages/SendEmailStatus";
import ResetPasswordMessage from "./Pages/ResetPasswordMessage";

import ChangePassword from "./Pages/ChangePassword";

// import CoursesHome from './Pages/CourseCatalog/CoursesHome'
// import LearnPythonDetailedPage from './Pages/LearnProgrammingSections/LearnPythonDetailedPage';
import PythonRoadmap from "./Pages/DetailedRoadmapSection/PythonRoadmap";
import PythonTest from "./Pages/OnlineTests/PythonTest";
import PythonTestReport from "./Pages/ModuleTest/PythonTestReport";
import PrintLesson from "./Pages/Lessons/PrintLesson";
import OutputPrintTest from "./Pages/ModuleTest/OutputPrintTest";

// Dashboard pages
import { AdminDashboard } from "./Pages/dashboard/AdminDashboard";
import { SuperAdminDashboard } from "./Pages/dashboard/SuperAdminDashboard";
import { MentorDashboard } from "./Pages/dashboard/MentorDashboard";
import { UserDashboard } from "./Pages/dashboard/UserDashboard";
import { HiringPartnerDashboard } from "./Pages/dashboard/HiringPartnerDashboard";

// Profile pages
import UserProfile from "./Pages/user_profile/UserProfile.jsx";
import ViewUserProfile from "./Pages/user_profile/ViewUserProfile.jsx";

// Manage pages
import { Approvals } from "./Pages/manage/Approvals";
import { UsersManage } from "./Pages/manage/UsersManage";
import { CategoriesManage } from "./Pages/manage/CategoriesManage";
import { CoursesManage } from "./Pages/manage/CoursesManage";
import SkillTestManage from "./Pages/manage/Skill.test.jsx";
import { CourseCreate } from "./Pages/manage/CourseCreate";
import { CourseEdit } from "./Pages/manage/CourseEdit";
import { AdminCreate } from "./Pages/manage/AdminCreate";
import { CourseModuleManager } from "./Pages/manage/CourseModuleManager";
import CourseManageDashboard from "./Pages/manage/CourseManageDashboard";
import { ContentCreate } from "./Pages/manage/ContentCreate";
import ContentEdit from "./Pages/manage/ContentEdit";
import EnrollmentsManager from "./Pages/manage/EnrollmentsManager";

// !job portal

import JobPortalPage from "./Components/JobPortal/JobPortalPage";
import JobDetailsPage from "./Components/JobPortal/JobDetailsPage";
// import JobApplicationPage from '../Components/JobPortal/JobApplicationPage';
import JobApplicationSuccess from "./Components/JobPortal/JobApplicationSuccess";
import SearchDetails from "./Components/JobPortal/JobApplicationForm";
import JobDetails from "./Components/JobPortal/JobCard";
import JobLandingPage from "./Components/NewJobPortal/JobLandingPage";
import JobApplication from "./Components/NewJobPortal/JobApplication";

// blogs
import BlogPage from "./Components/Blog/BlogPage";
import NewPostPage from "./Components/Blog/NewPostPage";
import EditPostPage from "./Components/Blog/EditPostPage";
import PostPreviewPage from "./Components/Blog/PostPreviewPage";
import PostSuccessPage from "./Components/Blog/PostSuccessPage";
import ViewPostPage from "./Components/Blog/ViewPostPage";

//  courses
import CourseDetail from "./Components/CourseDetails/CourseDetail.jsx";
import InstructorDetails from "./Components/CourseDetails/InstructorDetails.jsx";
import CourseDetailsTeam from "./Components/CourseDetails/CourseDetailsTeam.jsx";
import PaymentDetails from "./Components/CourseDetails/PaymentDetails.jsx";
import CoursesHome from "./Components/CourseDetails/CourseCatalog/CoursesHome.jsx";

import ProblemView from "./Components/CourseDetails/Problems/ProblemView.jsx";
import AIHelpView from "./Components/CourseDetails/Problems/AIHelpView.jsx";
import ProblemNavbar from "./Components/CourseDetails/Problems/ProblemsNavbar.jsx";
import RightCodePanel from "./Components/CourseDetails/Problems/RightCodePanel.jsx";
import SolutionsView from "./Components/CourseDetails/Problems/SolutionsView.jsx";
import Submissions from "./Components/CourseDetails/Problems/SubmissionView.jsx";
 
// recent-contest
import BookmarkedProblems from "./Components/CourseDetails/Problems/Recent_Contest/BookmarkedProblems.jsx";
import ExplainedProblems from "./Components/CourseDetails/Problems/Recent_Contest/ExplainedProblems.jsx";
import RecentContestProblems from "./Components/CourseDetails/Problems/Recent_Contest/RecentContestProblems.jsx";

import LearnPythonDetailedPage from "./Components/CourseDetails/CourseCatalog/LearnPythonDetailedPage.jsx";

// compiler
import CompilerPage from "./Components/Compiler/CompilerPage.jsx";
  
// contest
import ContestPage from './Components/Contest/ContestPage.jsx'
import ContestDetailPage from './Components/Contest/ContestDetailPage.jsx'
import ContestDetailsPage from './Components/Contest/ContestDetailsPage.jsx'
import ContestStartPage from './Components/Contest/ContestStartPage.jsx'
import ContestAssessmentPage from './Components/Contest/ContestAssessmentPage.jsx'
import ContestSummaryPage from './Components/Contest/ContestSummaryPage.jsx'
import ContestResultsPage from './Components/Contest/ContestResultsPage.jsx'
import UpcomingContestDetails from './Components/Contest/UpcomingContestDetails.jsx'
import UpcomingContestDivisionPage from './Components/Contest/UpcomingContestDivisionPage.jsx'
import PastContestDetailsPage from './Components/Contest/PastContestDetailsPage.jsx'
import PastContestDivisionPage from './Components/Contest/PastContestDivisionPage.jsx'
import CodeOfConductPage from './Components/Contest/CodeOfConductPage.jsx'

// profile
// !Profile
import  MyJobAndInternship from "./Pages/Profile/MyJobAndInternship.jsx";
import OrganizerDashboard from "./Pages/Profile/OrganizerDashboard.jsx";
import Profile from "./Pages/Profile/Profile.jsx";

import CertificateOfParticipant from "./Pages/Profile/MyJobInternshipComponentShared/CertificateOfParticipant.jsx";

// contest
import ContestsCatalog from './Pages/Contest/ContestsCatalog';
import ContestDetail from './Pages/Contest/ContestDetail';
import ContestAttempt from './Pages/Contest/ContestAttempt';
import ContestLeaderboard from './Pages/Contest/ContestLeaderboard';
import CodingContestAttempt from './Pages/Contest/CodingContestAttempt';
import ContestQuestionsList from './Pages/Contest/ContestQuestionsList';
import ContestCreate from './Pages/Contest/ContestCreate';
import ContestManageDashboard from './Pages/Contest/ContestManageDashboard';
import ContestQuestionsManager from './Pages/Contest/ContestQuestionsManager';
import ContactForm from './Components/ContactForm';


// UpperNavbar

import UpperNavbar from "./Components/CourseDetails/Problems/UpperNavbar.jsx";
// Nitesh routes and imports
import ContactPage from "./Pages/ContactPage.jsx";
import AdminContactManagement from "./Pages/Admin/AdminContactUs.jsx";
import PublicProfile from "./Pages/public/PublicProfile.jsx"
import PrivacySettings from "./Pages/PrivacySettings.jsx";
import UserProfile1 from "./Pages/profile1/UserProfile.jsx";

// Admin pages
import { AdminPracticeApproval } from "./Pages/Admin/AdminPracticeApproval.jsx";
import { BadgeManagement } from "./Pages/Admin/BadgeManagement.jsx";
import CreatePracticeCategory from "./Pages/Admin/CreatePracticeCategory.jsx";
import { LeaderboardConfig } from "./Pages/Admin/LeaderboardConfig.jsx";
import WalletDashboard from './Components/wallet/WalletDashboard';
import CatalogBrowser from './Components/wallet/CatalogBrowser';
import MyPurchases from './Components/wallet/MyPurchases';
import WalletItemManager from './Components/wallet/WalletItemManager';
import WalletConfigManager from './Components/wallet/WalletConfigManager';
import AboutUs from "./Components/AboutUs.jsx";
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "100vh" }}
      >
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (requireAdmin && !isAdmin()) {
    return <Navigate to="/" />;
  }

  return children;
};

// Dashboard Route Handler
const DashboardRoute = () => {
  const { user, isAdmin, isSuperAdmin, isMentor } = useAuth();

  if (isSuperAdmin()) {
    return <SuperAdminDashboard />;
  } else if (isAdmin()) {
    return <AdminDashboard />;
  } else if (isMentor()) {
    return <MentorDashboard />;
  } else if (user?.role === "HIRING_PARTNER") {
    return <HiringPartnerDashboard />;
  } else {
    return <UserDashboard />;
  }
};

const App = () => {
  const { user, loading, isAdmin } = useAuth();

  return (
    <div>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route
            index
            element={user ? <Homepage /> : <Navigate to="/login" />}
          />
          <Route path="user1" element={<UserProfile1 />} />
          <Route path="contactus" element={<ContactPage />} />
          <Route path="/dashboard/contacts" element={<AdminContactManagement />} />
          <Route path="register" element={<Register />} />
          <Route path="login" element={<Login />} />
          <Route path="profile/:username" element={<PublicProfile />} />
          <Route path="/profile/privacy" element={<PrivacySettings />} />
          <Route path="/aboutus" element={<AboutUs />} />
          {/* Homepage */}
          {/* <Route index element={<HomePage />} /> */}
          <Route path="/home" element={<Home2 />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<Forgotpassword />} />
          <Route path="/send-emailstatus" element={<SendEmailStatus />} />
          <Route
            path="/resetpassword-status"
            element={<ResetPasswordMessage />}
          />
          <Route path="/changepassword" element={<ChangePassword />} />

          <Route path="/coursecatalog" element={<CoursesHome />} />
          <Route
            path="/coursecatalog/:contentId/"
            element={<LearnPythonDetailedPage />}
          />
          <Route path="/roadmaps/:roadmapSlug" element={<PythonRoadmap />} />
          <Route path="/practicetests/:skillName" element={<PythonTest />} />
          <Route
            path="/module-test/python/output-print"
            element={<PythonTestReport />}
          />
          <Route path="/learn-python/print-lesson" element={<PrintLesson />} />
          <Route
            path="/module-test/python-output-print"
            element={<OutputPrintTest />}
          />
           {/* Wallet routes */}
        <Route
          path="/wallet"
          element={
              <WalletDashboard />
            
          }
        />
        <Route
          path="/wallet/catalog"
          element={
            
              <CatalogBrowser />
            
          }
        />
        <Route
          path="/wallet/purchases"
          element={
            
              <MyPurchases />
            
          }
        />

          {/* Job Portal Routes */}
          <Route path="/job-portal" element={<JobLandingPage />} />
          <Route path="/jobs" element={<JobPortalPage />} />
          <Route path="/jobs/search" element={<SearchDetails />} />
          <Route path="/jobs/:id/details" element={<JobDetailsPage />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/jobs/:id/apply" element={<JobApplication />} />
          <Route
            path="/jobs/:id/application-success"
            element={<JobApplicationSuccess />}
          />

          {/* blogs */}
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/new-post" element={<NewPostPage />} />
          <Route path="/blog/new-post/edit" element={<EditPostPage />} />
          <Route path="/blog/new-post/preview" element={<PostPreviewPage />} />
          <Route path="/blog/post-success" element={<PostSuccessPage />} />
          <Route path="/blog/view-post" element={<ViewPostPage />} />

          {/* courses */}
          <Route path="/courses/allCourses" element={<CoursesHome />} />
          <Route path="/courses/course-detail" element={<CourseDetail />} />
          <Route
            path="/courses/instructor-detail"
            element={<InstructorDetails />}
          />
          <Route
            path="/courses/course-details-team"
            element={<CourseDetailsTeam />}
          />
          {/* <Route path="/courses/payment" element={<PaymentDetails />} /> */}
          {/* <Route path='/courses/coursecatalog' element={<CoursesHome />}/> */}
          {/* Dynamic course detail route driven by course.path from CourseCatalog */}
          <Route
            path="/courses/coursecatalog/:coursePath"
            element={<LearnPythonDetailedPage />}
          />

          {/* <Route path='/courses/roadmaps/pythonroadmap' element={<PythonRoadmap />}/> */}
          {/* <Route path='/courses/practicetests/python' element={<PythonTest />}/> */}
          {/* <Route path="/courses/module-test/python/output-print" element={<PythonTestReport />} /> */}
          {/* <Route path="/courses/learn-python/print-lesson" element={<PrintLesson />} /> */}
          {/* <Route path="/courses/module-test/python-output-print" element={<OutputPrintTest />} /> */}

          {/* Problems */}
          <Route path="/coursecatalog/:contentId/problems/:id" element={<ProblemView />} />
          <Route path="/coursecatalog/:contentId/problems/:id/submissions" element={<Submissions />} />
          <Route path="/coursecatalog/:contentId/problems/:id/solutions" element={<SolutionsView />} />
          <Route path="/coursecatalog/:contentId/problems/:id/ai-help" element={<AIHelpView />} />

          {/* Recent Context */}
          <Route
            path="/recent-context/bookmarked"
            element={<BookmarkedProblems />}
          />
          <Route
            path="/recent-context/explained"
            element={<ExplainedProblems />}
          />
          <Route
            path="/recent-context/contest"
            element={<RecentContestProblems />}
          />

          {/* compiler */}
          <Route path="/compiler" element={<CompilerPage />} />

          {/* Contest Routes */}
          <Route path="/contest" element={<ContestPage />} />
          <Route path="/contest/code-of-conduct" element={<CodeOfConductPage />} />
          <Route
            path="/contest/history/:contestId"
            element={<PastContestDetailsPage />}
          />
          <Route
            path="/contest/history/:contestId/division/:divisionId"
            element={<PastContestDivisionPage />}
          />

          {/* Contest Routes */}
          <Route
            path="/contest/ongoing/:contestId"
            element={<ContestDetailsPage />}
          />
          <Route
            path="/contest/ongoing/:contestId/start"
            element={<ContestStartPage />}
          />
          <Route
            path="/contest/ongoing/:contestId/assessment"
            element={<ContestAssessmentPage />}
          />
          <Route
            path="/contest/ongoing/:contestId/summary"
            element={<ContestSummaryPage />}
          />
          <Route
            path="/contest/ongoing/:contestId/results"
            element={<ContestResultsPage />}
          />

          {/* Upcoming Contest Practice Problems */}
          <Route
            path="/contest/upcoming/:contestId"
            element={<UpcomingContestDetails />}
          />
          <Route
            path="/contest/upcoming/:contestId/division/:divisionId"
            element={<UpcomingContestDivisionPage />}
          />
          {/* <Route path="/contest/upcoming/:contestId/practice-problems" element={<UpcomingContestPracticeProblemsPage />} /> */}

          {/*   profile - Protected Routes */}
          <Route
            path="myjobandinternship"
            element={
              <ProtectedRoute>
                <MyJobAndInternship />
              </ProtectedRoute>
            }
          />
          <Route
            path="organizerdashboard"
            element={
              <ProtectedRoute>
                <OrganizerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="certificateofparticipant"
            element={
              <ProtectedRoute>
                <CertificateOfParticipant />
              </ProtectedRoute>
            }
          />

          {/* Dashboard - Dynamic based on role */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardRoute />
              </ProtectedRoute>
            }
          />

          {/* User Dashboard */}
          <Route
            path="/user/dashboard"
            element={
              <ProtectedRoute>
                <UserDashboard />
              </ProtectedRoute>
            }
          />

          {/* Profile routes */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <UserProfile />
              </ProtectedRoute>
            }
          />
          
          {/* View other user's profile */}
          <Route
            path="/users/:username/dashboard"
            element={<ViewUserProfile />}
          />

          {/* Mentor Routes */}
          <Route
            path="/mentor/dashboard"
            element={
              <ProtectedRoute>
                <MentorDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/mentor/courses/create"
            element={
              <ProtectedRoute>
                <CourseCreate />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/courses/edit/:id"
            element={
              <ProtectedRoute>
                <CourseEdit />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/courses/:courseId/modules"
            element={
              <ProtectedRoute>
                <CourseModuleManager />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/courses/:courseId/manage"
            element={
              <ProtectedRoute>
                <CourseManageDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/courses/:courseId/enrollments"
            element={
              <ProtectedRoute>
                <EnrollmentsManager />
                
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/modules/:moduleId/content/create"
            element={
              <ProtectedRoute>
                <ContentCreate />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/content/:contentId/edit"
            element={
              <ProtectedRoute>
                <ContentEdit />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/contests/create"
            element={
              <ProtectedRoute>
                <ContestCreate />
              </ProtectedRoute>
            }
          />

          {/* Admin routes */}
          <Route
            path="/dashboard/approvals"
            element={
              <ProtectedRoute requireAdmin>
                <Approvals />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/users"
            element={
              <ProtectedRoute requireAdmin>
                <UsersManage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/categories"
            element={
              <ProtectedRoute requireAdmin>
                <CategoriesManage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/courses"
            element={
              <ProtectedRoute requireAdmin>
                <CoursesManage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/skill-test"
            element={
              <ProtectedRoute requireAdmin>
                <SkillTestManage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/courses/create"
            element={
              <ProtectedRoute requireAdmin>
                <CourseCreate />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/courses/edit/:id"
            element={
              <ProtectedRoute requireAdmin>
                <CourseEdit />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admins/create"
            element={
              <ProtectedRoute requireAdmin>
                <AdminCreate />
              </ProtectedRoute>
            }
          />



          <Route path="/contests" element={<ContestsCatalog />} />
        <Route path="/contests/:id" element={<ContestDetail />} />
        <Route path="/dashboard/contactf" element={<ContactForm />} />
        <Route 
          path="/contests/:id/attempt" 
          element={
            <ProtectedRoute>
              <ContestAttempt />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/contests/:id/code" 
          element={
            <ProtectedRoute>
              <CodingContestAttempt />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/contests/:id/questions" 
          element={
            <ProtectedRoute>
              <ContestQuestionsList />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/contests/:id/questions/:questionId/solve" 
          element={
            <ProtectedRoute>
              <CodingContestAttempt />
            </ProtectedRoute>
          } 
        />
        <Route path="/contests/:id/leaderboard" element={<ContestLeaderboard />} />
        
        <Route 
          path="/contests/create" 
          element={
            <ProtectedRoute>
              <ContestCreate />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/manage/contests" 
          element={
            <ProtectedRoute>
              <ContestManageDashboard />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/manage/contests/:contestId/questions" 
          element={
            <ProtectedRoute>
              <ContestQuestionsManager />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/dashboard/practice-approval"
          element={
            <ProtectedRoute requireAdmin>
              <AdminPracticeApproval />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/badge-management"
          element={
            <ProtectedRoute requireAdmin>
              <BadgeManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/create-practice-category"
          element={
            <ProtectedRoute>
              <CreatePracticeCategory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/leaderboard-config"
          element={
            <ProtectedRoute requireAdmin>
              <LeaderboardConfig />
            </ProtectedRoute>
          }
        />

        </Route>




      </Routes>

      <Toaster
        position="top-right"
        reverseOrder={false}
        toastOptions={{
          duration: 1400,
          style: {
            borderRadius: "8px",
            padding: "12px 16px",
            fontSize: "15px",
            color: "#fff",
          },

          // Success Toast
          success: {
            style: {
              background: "linear-gradient(135deg, #28a745, #4ece69)",
              boxShadow: "0 4px 14px rgba(40,167,69,.4)",
            },
            iconTheme: {
              primary: "white",
              secondary: "#28a745",
            },
          },

          // Error Toast
          error: {
            style: {
              background: "linear-gradient(135deg, #d9534f, #f44336)",
              boxShadow: "0 4px 14px rgba(244,67,54,.4)",
            },
            iconTheme: {
              primary: "white",
              secondary: "#d9534f",
            },
          },

          // Loading Toast
          loading: {
            style: {
              background: "linear-gradient(135deg, #0275d8, #3b8ef3)",
              boxShadow: "0 4px 14px rgba(2,117,216,.4)",
            },
          },

          // Custom Warning
          custom: {
            style: {
              background: "linear-gradient(135deg, #f0ad4e, #ffb647)",
              boxShadow: "0 4px 14px rgba(240,173,78,.4)",
            },
          },
        }}
      />
    </div>
  );
};

export default App;
