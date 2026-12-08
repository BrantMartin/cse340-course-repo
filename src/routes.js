import express from "express";
import { showHomePage } from "./controllers/index.js";
import {
	showNewOrganizationForm,
	showOrganizationsPage,
	showOrganizationDetailsPage,
	processNewOrganizationForm,
	organizationValidation,
	showEditOrganizationForm,
	processEditOrganizationForm,
} from "./controllers/organizations.js";
import {
	showProjectsPage,
	showProjectDetailsPage,
	showNewProjectForm,
	processNewProjectForm,
	projectValidation,
	showEditProjectForm,
	processEditProjectForm,
} from "./controllers/projects.js";
import {
	showCategoriesPage,
	showCategoryDetailsPage,
	showAssignCategoriesForm,
	processAssignCategoriesForm,
	categoryValidation,
	showNewCategoryForm,
	processNewCategoryForm,
	showEditCategoryForm,
	processEditCategoryForm,
} from "./controllers/categories.js";
import { testErrorPage } from "./controllers/errors.js";
import {
	processVolunteerSignup,
	processVolunteerRemoval,
} from "./controllers/volunteers.js";
import {
	showUserRegistrationForm,
	processUserRegistrationForm,
	showLoginForm,
	processLoginForm,
	processLogout,
	requireLogin,
	showDashboard,
	requireRole,
	showUsersPage,
} from "./controllers/users.js";

const router = express.Router();

router.get("/", showHomePage);
router.get("/organizations", showOrganizationsPage);
router.get("/projects", showProjectsPage);
router.get("/categories", showCategoriesPage);
router.get("/organization/:id", showOrganizationDetailsPage);
router.get("/project/:id", showProjectDetailsPage);
router.get("/category/:id", showCategoryDetailsPage);
router.get("/new-organization", requireRole("admin"), showNewOrganizationForm);
// Route to display the edit organization form
router.get(
	"/edit-organization/:id",
	requireRole("admin"),
	showEditOrganizationForm,
);
// Route for new project page
router.get("/new-project", requireRole("admin"), showNewProjectForm);
router.get(
	"/assign-categories/:projectId",
	requireRole("admin"),
	showAssignCategoriesForm,
);
// Route to handle new project form submission
router.post(
	"/new-project",
	requireRole("admin"),
	projectValidation,
	processNewProjectForm,
);
// Route to handle new organization form submission
router.post(
	"/new-organization",
	requireRole("admin"),
	organizationValidation,
	processNewOrganizationForm,
);
// Route to handle the edit organization form submission
router.post(
	"/edit-organization/:id",
	requireRole("admin"),
	organizationValidation,
	processEditOrganizationForm,
);
router.post(
	"/assign-categories/:projectId",
	requireRole("admin"),
	processAssignCategoriesForm,
);
// error-handling routes
router.get("/test-error", testErrorPage);
// form routes
router.get("/edit-project/:id", requireRole("admin"), showEditProjectForm);
router.post(
	"/edit-project/:id",
	requireRole("admin"),
	projectValidation,
	processEditProjectForm,
);
router.get("/new-category", requireRole("admin"), showNewCategoryForm);
router.post(
	"/new-category",
	requireRole("admin"),
	categoryValidation,
	processNewCategoryForm,
);
router.get("/edit-category/:id", requireRole("admin"), showEditCategoryForm);
router.post(
	"/edit-category/:id",
	requireRole("admin"),
	categoryValidation,
	processEditCategoryForm,
);
// User registration routes
router.get("/register", showUserRegistrationForm);
router.post("/register", processUserRegistrationForm);
// User login routes
router.get("/login", showLoginForm);
router.post("/login", processLoginForm);
router.get("/logout", processLogout);
// Protected dashboard route
router.get("/dashboard", requireLogin, showDashboard);
router.get("/users", requireRole("admin"), showUsersPage);
router.post("/project/:id/volunteer", requireLogin, processVolunteerSignup);
router.post("/project/:id/unvolunteer", requireLogin, processVolunteerRemoval);

export default router;
