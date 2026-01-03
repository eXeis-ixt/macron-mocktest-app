// ============================================================================
// API CONFIGURATION
// ============================================================================
// Update this file to configure your authentication API endpoint
// 
// The API should return a JSON response with this structure:
// {
//   "success": true,
//   "data": [
//     { "id": 1, "mail": "email@example.com", "created_at": "..." },
//     ...
//   ],
//   "meta": {
//     "current_page": 1,
//     "last_page": 10,
//     "per_page": 20,
//     "total": 200
//   }
// }

export const API_CONFIG = {
    // Your Laravel API endpoint for email authentication
    // Update this URL to point to your Laravel API endpoint
    // Example: 'https://your-api-domain.com/api/mail-auth'
    AUTH_API_URL: process.env.AUTH_API_URL || 'https://macron.antlerslabs.com/api/mail-auths',
    
    // Number of emails to fetch per page (max 100 based on your Laravel controller)
    PER_PAGE: 100,
    
    // Enable/disable API validation
    // Set to true to use API validation (default)
    // Set to false to use demo email list instead
    USE_API: true,
}

