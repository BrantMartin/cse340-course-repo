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

export {
	getAllCategories,
	getCategoryByID,
	getCategoriesOfProject,
	updateCategoryAssignments,
};
