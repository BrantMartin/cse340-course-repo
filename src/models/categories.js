import db from "./db.js";

const getAllCategories = async () => {
	const query = `
      SELECT category_id, name
      FROM public.category;
    `;

	const result = await db.query(query);

	return result.rows;
};

const getCategoryByID = async (categoryId) => {
	const query = `
  SELECT category_id, name
  FROM public.category
  WHERE category_id = $1
  `;
	const queryParams = [categoryId];
	const result = await db.query(query, queryParams);

	return result.rows.length > 0 ? result.rows[0] : null;
};

const getCategoriesOfProject = async (projectId) => {
	const query = `
    SELECT c.name , c.category_id
    FROM public.service_project AS sp
    JOIN public.service_project_category spc ON sp.service_project_id = spc.service_project_id
    JOIN public.category c ON spc.category_id = c.category_id
    WHERE sp.service_project_id = $1
    `;

	const queryParams = [projectId];
	const result = await db.query(query, queryParams);

	return result.rows;
};

const assignCategoryToProject = async (projectId, categoryId) => {
	const query = `
    INSERT INTO public.service_project_category (service_project_id, category_id)
    VALUES ($1, $2)
  `;

	await db.query(query, [projectId, categoryId]);
};

const updateCategoryAssignments = async (projectId, categoryIds) => {
	// Remove all existing assignments for this project
	const deleteQuery = `
    DELETE FROM public.service_project_category
    WHERE service_project_id = $1
  `;
	await db.query(deleteQuery, [projectId]);

	// Add the newly selected categories
	for (const categoryId of categoryIds) {
		await assignCategoryToProject(projectId, categoryId);
	}
};

const createCategory = async (name) => {
	const query = `
    INSERT INTO public.category (name)
    VALUES ($1)
    RETURNING category_id;
  `;

	const result = await db.query(query, [name]);

	if (result.rows.length === 0) {
		throw new Error("Failed to create category");
	}

	if (process.env.ENABLE_SQL_LOGGING === "true") {
		console.log(
			"Created new category with ID:",
			result.rows[0].category_id,
		);
	}

	return result.rows[0].category_id;
};

const updateCategory = async (categoryId, name) => {
	const query = `
    UPDATE public.category
    SET name = $1
    WHERE category_id = $2
    RETURNING category_id;
  `;

	const result = await db.query(query, [name, categoryId]);

	if (result.rows.length === 0) {
		throw new Error("Category not found");
	}

	if (process.env.ENABLE_SQL_LOGGING === "true") {
		console.log("Updated category with ID:", categoryId);
	}

	return result.rows[0].category_id;
};

export {
	getAllCategories,
	getCategoryByID,
	getCategoriesOfProject,
	updateCategoryAssignments,
  createCategory,
  updateCategory
};
