// Import any needed model functions
import {
	getAllCategories,
	getCategoryByID,
	getCategoriesOfProject,
	updateCategoryAssignments,
} from "../models/categories.js";
import { getProjectsOfCategory, getProjectDetails } from "../models/projects.js";

// Define any controller functions
const showCategoriesPage = async (req, res) => {
	const categories = await getAllCategories();
	const title = "Service Categories";

	res.render("categories", { title, categories });
};

const showCategoryDetailsPage = async (req, res, next) => {
	const categoryId = req.params.id;
	const categoryDetails = await getCategoryByID(categoryId);

	if (!categoryDetails) {
		const err = new Error("Category Not Found");
		err.status = 404;
		return next(err);
	}

	const projects = await getProjectsOfCategory(categoryId);

	const title = "Category Details";

	res.render("category", { title, categoryDetails, projects });
};

const showAssignCategoriesForm = async (req, res, next) => {
	const projectId = req.params.projectId;

	const projectDetails = await getProjectDetails(projectId);
	if (!projectDetails) {
		const err = new Error("Project Not Found");
		err.status = 404;
		return next(err);
	}

	const categories = await getAllCategories();
	const assignedCategories = await getCategoriesOfProject(projectId);
	const title = "Assign Categories to Project";

	res.render("assign-categories", {
		title,
		projectDetails,
		categories,
		assignedCategories,
	});
};

const processAssignCategoriesForm = async (req, res) => {
	const projectId = req.params.projectId;

	// A single checked box arrives as a string, and none checked arrives as undefined,
	// so normalize to an array either way.
	const selected = req.body.categoryIds;
	const categoryIds = Array.isArray(selected)
		? selected
		: selected
			? [selected]
			: [];

	await updateCategoryAssignments(projectId, categoryIds);

	req.flash("success", "Categories updated successfully.");
	res.redirect(`/project/${projectId}`);
};

// Export any controller functions
export {
	showCategoriesPage,
	showCategoryDetailsPage,
	showAssignCategoriesForm,
	processAssignCategoriesForm,
};
