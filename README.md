# Macron World Wide System Lock

A premium, multi-platform (Windows, Linux) desktop application that wraps the `macronworldwide.com` mock test platform with email-based authentication.

## Features

- **Premium UI**: Modern, glassmorphic design built with React, Tailwind CSS v4, and Framer Motion.
- **Email Authentication**: Secure email-based login with API validation to verify email existence.
- **Admin Renewal**: Allows administrators to unlock or extend sessions with a password.
- **User Logout**: Dedicated logout button for users to end their session manually.
- **Multi-platform**: Fully configured for Windows (.exe) and Linux (.AppImage).

## Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) (comes with Node.js)

## Installation

1. **Clone the repository**:
   ```bash
   git clone git@github.com:EFINIX-IT/mocktest-application.git
   cd mocktest-application
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

## Development

To run the application in development mode with Hot Module Replacement (HMR):

```bash
npm run dev
```

## Building for Distribution

### Windows (.exe)
**IMPORTANT**: You must run this command on a **Windows machine** to generate the `.exe` installer.

```bash
npm run dist
```
The installer will be generated in the `dist/` folder as `Macron World Wide System Lock Setup 1.0.0.exe`.

### Linux (.AppImage)
Run this command on a Linux machine:

```bash
npm run dist
```
The AppImage will be generated in the `dist/` folder.

## Customization

### Application Name
To change the name of the application, edit the `productName` field in `package.json`:
```json
"productName": "Your Custom Name"
```

### Application Icon
1. Place your icon files in the `resources/` directory:
   - **Windows**: `resources/icon.ico` (256x256)
   - **Linux**: `resources/icon.png` (512x512)
2. Rebuild the application using `npm run dist`.

## License

Copyright © 2025 Macron World Wide. All rights reserved.
