// Central place for the site URL and credentials. Override with environment variables if needed.
export const ENV = {
  orangehrm: {
    baseURL: process.env.HRM_BASE_URL ?? 'https://opensource-demo.orangehrmlive.com',
    // Public demo credentials published on the OrangeHRM login page
    username: process.env.HRM_USERNAME ?? 'Admin',
    password: process.env.HRM_PASSWORD ?? 'admin123',
  },
};
