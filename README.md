# Text Converter App

A Next.js application that converts text between active and passive voice using Google Gemini AI.

## Features

- 🎨 Modern, beautiful UI with dark theme and glassmorphism effects
- 🤖 Powered by Google Gemini Flash AI model
- ⚡ Real-time text conversion
- 🎯 Simple, user-friendly interface
- 📱 Fully responsive design

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Google Gemini API key ([Get one here](https://aistudio.google.com/app/apikey))

### Installation

1. **Clone or navigate to the project directory**

2. **Install dependencies**

   Due to PowerShell execution policy restrictions, you may need to run:
   
   ```bash
   # Open Command Prompt (cmd) instead of PowerShell, then run:
   npm install
   ```

   Or temporarily allow script execution in PowerShell (run as Administrator):
   
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   npm install
   ```

3. **Configure your API key**

   Copy the `.env.example` file to `.env.local`:
   
   ```bash
   copy .env.example .env.local
   ```

   Then edit `.env.local` and replace `your_api_key_here` with your actual Gemini API key:
   
   ```
   GEMINI_API_KEY=your_actual_api_key_here
   ```

4. **Run the development server**

   ```bash
   npm run dev
   ```

5. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

1. Enter or paste your text in the large text area
2. Select the conversion mode:
   - **Active to Passive**: Converts active voice sentences to passive voice
   - **Passive to Active**: Converts passive voice sentences to active voice
3. Click the "Convert Text" button
4. View the converted result below

## Tech Stack

- **Framework**: Next.js 15
- **UI**: React 19
- **Styling**: Vanilla CSS with custom design system
- **AI**: Google Generative AI (Gemini Flash)
- **Language**: TypeScript

## Project Structure

```
text-converter-app/
├── app/
│   ├── api/
│   │   └── convert/
│   │       └── route.ts       # API endpoint for text conversion
│   ├── globals.css            # Global styles and design system
│   ├── layout.tsx             # Root layout component
│   └── page.tsx               # Main page component
├── .env.example               # Environment variables template
├── .gitignore
├── next.config.mjs
├── package.json
└── tsconfig.json
```

## Troubleshooting

### PowerShell Script Execution Error

If you encounter errors about scripts being disabled, either:
- Use Command Prompt (cmd) instead of PowerShell
- Or run PowerShell as Administrator and execute:
  ```powershell
  Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
  ```

### API Key Error

Make sure you have:
1. Created a `.env.local` file (not `.env.example`)
2. Added your actual Gemini API key
3. Restarted the development server after adding the key

## License

MIT
