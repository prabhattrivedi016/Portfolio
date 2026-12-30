export const siteConfig = {
  name: "Portfolio",
  description: "Personal portfolio website.",
  url: process.env.SITE_URL ?? "http://localhost:3000",
};

/** The only user who can open User Master and work on the data of other users (UserMaster.userId). */
export const adminUserId = 1;

/** Cookie with the user the admin chose in the top bar; ignored for everyone else. */
export const DATA_USER_COOKIE = "dataUser";
