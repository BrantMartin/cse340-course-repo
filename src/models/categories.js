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
  `
  const queryParams = [categoryId];
  const result = await db.query(query, queryParams);

	return result.rows.length > 0 ? result.rows[0] : null;
}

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

export { getAllCategories, getCategoryByID, getCategoriesOfProject };
