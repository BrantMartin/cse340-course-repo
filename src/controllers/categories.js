// Import any needed model functions
import {
	getAllCategories,
	getCategoryByID,
	getCategoriesOfProject,
	updateCategoryAssignments,
	createCategory,
	updateCategory,
} from "../models/categories.js";
import {
	getProjectsOfCategory,
	getProjectDetails,
} from "../models/projects.js";
import { body, validationResult } from "express-validator";

const categoryValidation = [
	body("name")
		.trim()
		.notEmpty()
		.withMessage("Category name is required")
		.isLength({ min: 3, max: 100 })
		.withMessage("Category name must be between 3 and 100 characters"),
];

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

const showNewCategoryForm = async (req, res) => {
	const title = "Add New Category";
	res.render("new-category", { title });
};

const processNewCategoryForm = async (req, res) => {
	const errors = validationResult(req);
	if (!errors.isEmpty()) {
		errors.array().forEach((error) => {
			req.flash("error", error.msg);
		});
		return res.redirect("/new-category");
	}

	const { name } = req.body;

	try {
		const newCategoryId = await createCategory(name);
		req.flash("success", "New category created successfully!");
		res.redirect(`/category/${newCategoryId}`);
	} catch (error) {
		console.error("Error creating new category:", error);
		req.flash("error", "There was an error creating the category.");
		res.redirect("/new-category");
	}
};

const showEditCategoryForm = async (req, res, next) => {
	const categoryId = req.params.id;
	const categoryDetails = await getCategoryByID(categoryId);

	if (!categoryDetails) {
		const err = new Error("Category Not Found");
		err.status = 404;
		return next(err);
	}

	const title = "Edit Category";
	res.render("edit-category", { title, categoryDetails });
};

const processEditCategoryForm = async (req, res) => {
	const categoryId = req.params.id;

	const errors = validationResult(req);
	if (!errors.isEmpty()) {
		errors.array().forEach((error) => {
			req.flash("error", error.msg);
		});
		return res.redirect(`/edit-category/${categoryId}`);
	}

	const { name } = req.body;

	try {
		await updateCategory(categoryId, name);
		req.flash("success", "Category updated successfully!");
		res.redirect(`/category/${categoryId}`);
	} catch (error) {
		console.error("Error updating category:", error);
		req.flash("error", "There was an error updating the category.");
		res.redirect(`/edit-category/${categoryId}`);
	}
};

// Export any controller functions
export {
	showCategoriesPage,
	showCategoryDetailsPage,
	showAssignCategoriesForm,
	processAssignCategoriesForm,
	categoryValidation,
	showNewCategoryForm,
	processNewCategoryForm,
	showEditCategoryForm,
	processEditCategoryForm,
};
