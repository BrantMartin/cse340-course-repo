import db from "./db.js";

const addVolunteer = async (userId, projectId) => {
	const query = `
        INSERT INTO public.volunteer (user_id, service_project_id)
        VALUES ($1, $2)
        ON CONFLICT (user_id, service_project_id) DO NOTHING
    `;

	await db.query(query, [userId, projectId]);

	if (process.env.ENABLE_SQL_LOGGING === "true") {
		console.log(`User ${userId} volunteered for project ${projectId}`);
	}
};

const removeVolunteer = async (userId, projectId) => {
	const query = `
        DELETE FROM public.volunteer
        WHERE user_id = $1 AND service_project_id = $2
    `;

	await db.query(query, [userId, projectId]);

	if (process.env.ENABLE_SQL_LOGGING === "true") {
		console.log(`User ${userId} removed from project ${projectId}`);
	}
};

const isUserVolunteering = async (userId, projectId) => {
	const query = `
        SELECT 1
        FROM public.volunteer
        WHERE user_id = $1 AND service_project_id = $2
    `;

	const result = await db.query(query, [userId, projectId]);

	return result.rows.length > 0;
};

const getVolunteerProjectsByUserId = async (userId) => {
	const query = `
        SELECT sp.service_project_id, sp.organization_id, sp.title, sp.description,
          sp.location, sp.project_date, o.name AS organization_name
        FROM public.volunteer AS v
        JOIN public.service_project sp ON v.service_project_id = sp.service_project_id
        JOIN public.organization o ON sp.organization_id = o.organization_id
        WHERE v.user_id = $1
        ORDER BY sp.project_date
    `;

	const result = await db.query(query, [userId]);

	return result.rows;
};

export {
	addVolunteer,
	removeVolunteer,
	isUserVolunteering,
	getVolunteerProjectsByUserId,
};
