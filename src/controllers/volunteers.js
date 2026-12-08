import { getProjectDetails } from "../models/projects.js";
import { addVolunteer, removeVolunteer } from "../models/volunteers.js";

const getRedirectPath = (req, projectId) => {
	if (req.body && req.body.returnTo === "dashboard") {
		return "/dashboard";
	}
	return `/project/${projectId}`;
};

const processVolunteerSignup = async (req, res) => {
	const projectId = req.params.id;
	const userId = req.session.user.user_id;

	try {
		const project = await getProjectDetails(projectId);

		if (!project) {
			req.flash("error", "That service project does not exist.");
			return res.redirect("/projects");
		}

		await addVolunteer(userId, projectId);
		req.flash(
			"success",
			`You are now volunteering for "${project.title}".`,
		);
	} catch (error) {
		console.error("Error adding volunteer:", error);
		req.flash("error", "There was an error signing you up to volunteer.");
	}

	res.redirect(getRedirectPath(req, projectId));
};

const processVolunteerRemoval = async (req, res) => {
	const projectId = req.params.id;
	const userId = req.session.user.user_id;

	try {
		await removeVolunteer(userId, projectId);
		req.flash("success", "You have been removed as a volunteer.");
	} catch (error) {
		console.error("Error removing volunteer:", error);
		req.flash("error", "There was an error removing you as a volunteer.");
	}

	res.redirect(getRedirectPath(req, projectId));
};

export { processVolunteerSignup, processVolunteerRemoval };
