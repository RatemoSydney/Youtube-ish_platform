const API_BASE_URL = 'http://localhost:3000/api';
// const config = {
//   apiUrl: API_BASE_URL,
//   maxFileSize: 100 * 1024 * 1024, // 100MB
//   allowedVideoTypes: ['video/mp4', 'video/webm', 'video/quicktime', 'video/avi']
// };
export const config = {
    apiURL: 'http://localhost:3000/api',
    uploadPath: '/uploads',
    maxFileSize: 104857600, // 100MB
    allowedVideoTypes: ['video/mp4', 'video/webm', 'video/ogg']
};