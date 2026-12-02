import db from "./db.js";

const getAllProjects = async () => {
	const query = `
        SELECT sp.service_project_id, sp.organization_id, sp.title, sp.description, sp.location, sp.project_date, o.name AS organization_name
        FROM public.service_project AS sp
        JOIN public.organization o ON sp.organization_id = o.organization_id
        ORDER BY sp.project_date
    `;

	const result = await db.query(query);

	return result.rows;
};

const getProjectsByOrganizationId = async (organizationId) => {
	const query = `
        SELECT
          service_project_id,
          organization_id,
          title,
          description,
          location,
          project_date
        FROM public.service_project
        WHERE organization_id = $1
        ORDER BY project_date;
      `;

	const queryParams = [organizationId];
	const result = await db.query(query, queryParams);

	return result.rows;
};

const getUpcomingProjects = async (number_of_projects) => {
	const query = `
        SELECT sp.service_project_id, sp.organization_id, sp.title, sp.description,
          sp.location, sp.project_date, o.name AS organization_name
        FROM public.service_project AS sp
        JOIN public.organization o ON sp.organization_id = o.organization_id
        WHERE sp.project_date >= CURRENT_DATE
        ORDER BY sp.project_date ASC
        LIMIT $1
    `;

	const queryParams = [number_of_projects];
	const result = await db.query(query, queryParams);

	return result.rows;
};

const getProjectDetails = async(projectId) => {
	const query = `
        SELECT sp.service_project_id, sp.organization_id, sp.title, sp.description, sp.location, sp.project_date, o.name AS organization_name
        FROM public.service_project AS sp
        JOIN public.organization o ON sp.organization_id = o.organization_id
        WHERE sp.service_project_id = $1
        ORDER BY sp.project_date
      `;

	const queryParams = [projectId];
	const result = await db.query(query, queryParams);

	return result.rows[0];
};

const getProjectsOfCategory = async (categoryId) => {
	const query = `
    SELECT sp.service_project_id, sp.organization_id, sp.title, sp.description, sp.location, sp.project_date
    FROM public.category AS c
    JOIN public.service_project_category spc ON c.category_id = spc.category_id
    JOIN public.service_project sp ON spc.service_project_id = sp.service_project_id
    WHERE c.category_id = $1
    ORDER BY sp.project_date
    `;

	const queryParams = [categoryId];
	const result = await db.query(query, queryParams);

	return result.rows;
};

const createProject = async (title, description, location, date, organizationId) => {
    const query = `
      INSERT INTO public.service_project (title, description, location, project_date, organization_id)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING service_project_id;
    `;

    const queryParams = [title, description, location, date, organizationId];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to create project');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Created new project with ID:', result.rows[0].service_project_id);
    }

    return result.rows[0].service_project_id;
}

const updateProject = async (
	projectId,
	title,
	description,
	location,
	date,
	organizationId,
) => {
	const query = `
    UPDATE public.service_project
    SET title = $1, description = $2, location = $3, project_date = $4, organization_id = $5
    WHERE service_project_id = $6
    RETURNING service_project_id;
  `;

	const queryParams = [
		title,
		description,
		location,
		date,
		organizationId,
		projectId,
	];
	const result = await db.query(query, queryParams);

	if (result.rows.length === 0) {
		throw new Error("Project not found");
	}

	if (process.env.ENABLE_SQL_LOGGING === "true") {
		console.log("Updated project with ID:", projectId);
	}

	return result.rows[0].service_project_id;
};

export {
	getAllProjects,
	getProjectsByOrganizationId,
	getUpcomingProjects,
	getProjectDetails,
	getProjectsOfCategory,
  createProject,
  updateProject,
};
