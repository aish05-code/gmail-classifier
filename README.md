# Gmail Classifier

A Next.js application that integrates with Gmail API to fetch emails and classify them using OpenAI's GPT model.

## Features

- Fetch emails from Gmail using Google API
- Classify emails into categories using OpenAI GPT
- Responsive UI with modern design
- Authentication via NextAuth.js

## Prerequisites

- Node.js (version 18 or higher)
- npm or yarn
- Google Cloud Console account for Gmail API access
- OpenAI API key

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/aish05-code/MagicSlidesApp_Assignment.git
   cd gmail-classifier
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env.local` file in the root directory and add the following:
   ```
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   NEXTAUTH_SECRET=your_nextauth_secret
   NEXTAUTH_URL=http://localhost:3000
   OPENAI_API_KEY=your_openai_api_key
   ```

4. Set up Google API credentials:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select an existing one
   - Enable the Gmail API
   - Create OAuth 2.0 credentials
   - Add your domain to authorized origins (http://localhost:3000 for development)

## Running the Application

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Open [http://localhost:3000](http://localhost:3000) in your browser.

3. Authenticate with Google and start classifying emails.

## Project Structure

- `app/` - Next.js app directory
  - `api/` - API routes
    - `auth/` - NextAuth configuration
    - `gmail/` - Gmail API integration
    - `classify/` - Email classification endpoint
  - `page.tsx` - Main application page
- `lib/` - Utility functions
  - `gmail.ts` - Gmail API helper functions

## Technologies Used

- Next.js 15
- React 18
- TypeScript
- Tailwind CSS
- NextAuth.js
- Google APIs
- OpenAI API

## Development

- `npm run build` - Build the application for production
- `npm run start` - Start the production server
- `npm run lint` - Run ESLint for code quality

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is private and proprietary.
