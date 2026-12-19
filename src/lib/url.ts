/** A path inside the site, under `base`: url("chapters/x/") is "/mri/chapters/x/". */
export const url = (path = "") => `${import.meta.env.BASE_URL.replace(/\/?$/, "/")}${path}`;
